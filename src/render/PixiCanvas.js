// src/render/PixiCanvas.js
// Renderizador isométrico con PixiJS. Solo dibuja: no conoce las reglas ni modifica el estado del juego.
// El tablero de React le pasa el estado con `render()` y recibe la interacción por callbacks.

import { Application, Container, Graphics, Polygon, Sprite, Text, Texture } from 'pixi.js';
import { PALETTE, hex } from '../art/palette';
import { cachedCanvas } from '../art/pixelCanvas';
import { unitFigure } from '../art/sprites';
import {
  BASE_H, TILE_H, TILE_W, WALL_H,
  depth, diamond, gridToScreen, prismOutline, tileLift, worldBounds,
} from './iso';
import {
  EMBESTIDA, GOLPE, HUMO, MUERTE, NUMERO_DANO, PASO_RUTA, REACCION, SUBIDA_NUMERO,
  blink, easeOutCubic, hop, lunge, shake,
} from './animations';

const TERRAIN_COLORS = {
  planicie: hex(PALETTE.grass),
  rampa: hex(PALETTE.ramp),
  bosque: hex(PALETTE.forest),
  castillo: hex(PALETTE.castleStone),
  muro: hex(PALETTE.wallStone),
  penasco: hex(PALETTE.rock),
};
const OBJECTIVE_COLOR = hex(PALETTE.objective);

// Ambos ejércitos visten de azul: el aro de la base y la barra de vida dicen de qué bando es cada figura
const SIDE_COLORS = {
  '0': { ring: hex(PALETTE.mexico), hp: hex(PALETTE.mexico) },
  '1': { ring: hex(PALETTE.usa), hp: hex(PALETTE.usa) },
};

const FIGURE_SCALE = 2;

// Los números flotantes van por encima de todo el tablero
const Z_NUMEROS = 1_000_000;
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const HIGHLIGHT = {
  reachable: { fill: 0x50a0ff, alpha: 0.4, stroke: 0x9ccaff },
  target: { stroke: 0xff4040 },
  selected: { stroke: 0xffd800 },
  hover: { stroke: 0xffffff },
  preview: { stroke: 0xffffff, alpha: 0.9 }, // casilla desde donde se atacaría tras moverse (discontinuo)
};

// Multiplica cada canal RGB: las casillas más altas se ven más claras, las caras laterales más oscuras
const shade = (color, factor) => {
  const channel = (shift) => Math.min(255, Math.round(((color >> shift) & 0xff) * factor));
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
};

export class IsoRenderer {
  constructor({ onCellClick, onCellHover, onCancel } = {}) {
    this.callbacks = { onCellClick, onCellHover, onCancel };
    this.app = null;
    this.world = null;
    this.tiles = []; // por casilla: { overlay, decor, cx, cy, height }
    this.unitSprites = new Map();
    this.hover = null;
    this.hoverIndex = null;
    // Tipo del último puntero que tocó el lienzo ('mouse' | 'touch' | 'pen'): con el dedo no hay hover
    this.lastPointerType = null;
    this.mapKey = null;
    this.destroyed = false;
    // Animaciones: la última acción vista (G.lastAction.id), las figuras caídas que aún se desvanecen
    // y los efectos independientes (números de daño, fogonazos, humo) que no se cortan con otra acción
    this.lastActionId = undefined;
    this.seenFirstState = false;
    this.dying = new Set();
    this.effects = [];
    // Velocidad del juego del último estado: cada animación y efecto guarda la suya al empezar
    this.speed = 1;
  }

  async init(element) {
    const app = new Application();
    await app.init({
      backgroundAlpha: 0,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      width: 10,
      height: 10,
    });
    await document.fonts?.ready;
    // StrictMode monta, desmonta y vuelve a montar: si ya se destruyó mientras cargaba, liberar y salir
    if (this.destroyed) {
      app.destroy(true, { children: true });
      return;
    }

    this.app = app;
    this.element = element;
    app.canvas.classList.add('iso-canvas');
    app.canvas.addEventListener('contextmenu', this.handleContextMenu);
    app.canvas.addEventListener('pointerleave', this.handlePointerLeave);
    app.canvas.addEventListener('pointerdown', this.handlePointerDown);
    element.appendChild(app.canvas);

    this.world = new Container({ sortableChildren: true });
    app.stage.addChild(this.world);
    this.hover = new Graphics();
    this.world.addChild(this.hover);
    app.ticker.add(this.tick);

    if (this.pending) this.render(this.pending);
  }

  destroy() {
    this.destroyed = true;
    if (!this.app) return;
    this.app.canvas.removeEventListener('contextmenu', this.handleContextMenu);
    this.app.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    this.app.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.app.ticker.remove(this.tick);
    this.app.destroy(true, { children: true });
    this.app = null;
  }

  setCallbacks(callbacks) {
    this.callbacks = callbacks;
  }

  // Mantener pulsado con el dedo también dispara `contextmenu`: ahí no cancela (solo el clic derecho)
  handleContextMenu = (event) => {
    event.preventDefault();
    if (this.lastPointerType !== 'touch') this.callbacks.onCancel?.();
  };

  handlePointerDown = (event) => {
    this.lastPointerType = event.pointerType;
  };

  // Con el dedo, `pointerleave` llega al levantarlo: no debe borrar el foco del toque
  handlePointerLeave = (event) => {
    if (event.pointerType !== 'touch') this.setHover(null);
  };

  // view: { G, reachable: number[], targets: unitId[], selectedPosition: number | null, previewPosition?: number | null,
  //         focusPosition?: number | null, speed?: 1 | 2 | 4, instant?: boolean }. `focusPosition` es la casilla
  //         enfocada con el dedo (se marca como el hover del ratón). `instant` (turno de la IA saltado) aplica las acciones sin animarlas
  render(view) {
    if (!this.app) {
      this.pending = view;
      return;
    }
    const { G } = view;
    const mapKey = `${G.map.width}x${G.map.height}:${G.terrain.join()}`;
    if (mapKey !== this.mapKey) this.buildTerrain(G);
    this.mapKey = mapKey;

    // Una acción nueva termina al instante la anterior. En el primer estado (montaje, recarga) no se anima nada
    const action = G.lastAction ?? null;
    const actionId = action?.id ?? null;
    const fresh = this.seenFirstState && actionId !== this.lastActionId;
    if (actionId !== this.lastActionId) this.finishActionAnimations();
    this.lastActionId = actionId;
    this.seenFirstState = true;
    this.speed = view.speed ?? 1;

    this.drawOverlays(view);
    // Sin acción que animar, las figuras se colocan y las caídas se retiran al instante, como en un reinicio
    this.drawUnits(view, fresh && !view.instant ? action : null);
  }

  // El terreno no cambia durante la partida: se construye una sola vez
  buildTerrain(G) {
    const { width, height } = G.map;
    for (const tile of this.tiles) tile.container.destroy({ children: true });
    this.tiles = [];

    const maxLift = Math.max(...G.elevation.map((e, i) => tileLift(e, G.terrain[i])));
    const bounds = worldBounds(width, height, maxLift);
    this.app.renderer.resize(bounds.width, bounds.height);
    this.world.position.set(bounds.originX, bounds.originY);

    G.terrain.forEach((terrain, index) => {
      const x = index % width;
      const y = Math.floor(index / width);
      const lift = tileLift(G.elevation[index], terrain);
      const { x: cx, y: cy } = gridToScreen(x, y, lift);
      const prismHeight = lift + BASE_H;

      const container = new Container({ zIndex: depth(x, y) });
      const prism = new Graphics();
      const base = G.scenario.objectives.includes(index) ? OBJECTIVE_COLOR : TERRAIN_COLORS[terrain];
      const top = shade(base, 0.78 + G.elevation[index] * 0.08);

      // Caras laterales: izquierda (frente-izquierda) y derecha (frente-derecha)
      prism
        .poly([cx - TILE_W / 2, cy, cx, cy + TILE_H / 2, cx, cy + TILE_H / 2 + prismHeight, cx - TILE_W / 2, cy + prismHeight])
        .fill(shade(top, 0.72))
        .poly([cx + TILE_W / 2, cy, cx, cy + TILE_H / 2, cx, cy + TILE_H / 2 + prismHeight, cx + TILE_W / 2, cy + prismHeight])
        .fill(shade(top, 0.55))
        .poly(diamond(cx, cy))
        .fill(top)
        .stroke({ width: 1, color: shade(top, 0.6), alpha: 0.7 });

      const decor = new Graphics();
      drawDecor(decor, terrain, cx, cy, prismHeight, top);

      const overlay = new Graphics();
      container.addChild(prism, decor, overlay);
      container.eventMode = terrain === 'penasco' ? 'passive' : 'static';
      container.cursor = terrain === 'penasco' ? 'default' : 'pointer';
      container.hitArea = new Polygon(prismOutline(cx, cy, prismHeight));
      // El clic dice si vino del dedo: Board.jsx usa entonces el flujo de tocar para enfocar y otra vez para actuar
      container.on('pointertap', (event) => {
        if (event.button === 0) this.callbacks.onCellClick?.(index, { touch: event.pointerType === 'touch' });
      });
      // Con el dedo, Pixi emite `pointerover` justo antes del toque: no es un hover
      container.on('pointerover', (event) => {
        if (event.pointerType !== 'touch') this.setHover(index);
      });

      this.world.addChild(container);
      this.tiles.push({ container, overlay, cx, cy, x, y, terrain });
    });
  }

  setHover(index) {
    if (index === this.hoverIndex) return;
    this.hoverIndex = index;
    this.hover.clear();
    if (index !== null) {
      const tile = this.tiles[index];
      this.hover.poly(diamond(tile.cx, tile.cy)).stroke({ width: 2, color: HIGHLIGHT.hover.stroke, alpha: 0.9 });
      this.hover.zIndex = depth(tile.x, tile.y) + 4;
    }
    this.callbacks.onCellHover?.(index);
  }

  drawOverlays({ G, reachable, targets, selectedPosition, previewPosition = null, focusPosition = null }) {
    const reachableSet = new Set(reachable);
    const targetPositions = new Set(targets.map(id => G.units[id]?.position));

    this.tiles.forEach((tile, index) => {
      const { overlay, cx, cy } = tile;
      overlay.clear();
      const shape = diamond(cx, cy);

      if (reachableSet.has(index)) {
        overlay.poly(shape).fill({ color: HIGHLIGHT.reachable.fill, alpha: HIGHLIGHT.reachable.alpha })
          .stroke({ width: 1, color: HIGHLIGHT.reachable.stroke, alpha: 0.9 });
      }
      if (G.scenario.objectives.includes(index) && !G.cells[index]) {
        overlay.star(cx, cy, 5, 8, 4).fill(0xffd800).stroke({ width: 1, color: 0x000000 });
      }
      if (G.ladders[index] !== undefined) drawLadder(overlay, cx, cy);
      if (targetPositions.has(index)) {
        overlay.poly(insetDiamond(cx, cy, 3)).stroke({ width: 3, color: HIGHLIGHT.target.stroke });
      }
      if (selectedPosition === index) {
        overlay.poly(insetDiamond(cx, cy, 3)).stroke({ width: 3, color: HIGHLIGHT.selected.stroke });
      }
      if (previewPosition === index) drawDashedDiamond(overlay, insetDiamond(cx, cy, 5));
      if (focusPosition === index) overlay.poly(shape).stroke({ width: 2, color: HIGHLIGHT.hover.stroke, alpha: 0.9 });
    });
  }

  drawUnits({ G }, action) {
    const reduced = prefersReducedMotion();
    const now = performance.now();
    const alive = Object.values(G.units)
      .filter(unit => unit.hp > 0 && unit.position !== null && unit.position !== undefined);

    for (const unit of alive) {
      let sprite = this.unitSprites.get(unit.id);
      if (!sprite) {
        sprite = createUnitSprite(unit);
        this.unitSprites.set(unit.id, sprite);
        this.world.addChild(sprite.container);
      }
      sprite.unit = unit;
      const tile = this.tiles[unit.position];
      if (sprite.cell !== unit.position) {
        // Solo recorre la ruta la unidad que la última acción movió; cualquier otro cambio (reinicio,
        // panel de depuración) la coloca directamente
        const walks = action?.type === 'move' && action.unitId === unit.id && sprite.cell !== undefined && !reduced;
        sprite.cell = unit.position;
        sprite.anim = null;
        if (walks) this.startWalk(sprite, action.path, now);
        else placeOn(sprite, tile);
      } else if (!sprite.anim) {
        placeOn(sprite, tile);
      }
      sprite.container.alpha = unit.hasActed ? 0.5 : 1;
      drawHpBar(sprite.hp, sprite.hpShown != null ? { ...unit, hp: sprite.hpShown } : unit);
    }

    // Antes de retirar ausentes: el objetivo de un ataque letal todavía tiene figura y debe caer
    if (action?.type === 'attack') this.startAttack(action, now, reduced);

    const aliveIds = new Set(alive.map(unit => unit.id));
    for (const [id, sprite] of this.unitSprites) {
      if (aliveIds.has(id)) continue;
      this.unitSprites.delete(id);
      if (sprite.dying) this.dying.add(sprite);
      else sprite.container.destroy({ children: true });
    }
  }

  // Recorre la ruta casilla por casilla con un salto en cada paso; cada tramo se pinta delante de sus dos casillas
  startWalk(sprite, path, now) {
    const tiles = (path ?? []).map(index => this.tiles[index]);
    const last = this.tiles[sprite.cell];
    const steps = tiles.length - 1;
    if (steps < 1 || tiles.at(-1) !== last) {
      placeOn(sprite, last);
      return;
    }
    sprite.anim = {
      start: now,
      speed: this.speed,
      duration: PASO_RUTA * steps,
      update: (ms) => {
        const segment = Math.min(steps - 1, Math.floor(ms / PASO_RUTA));
        const t = (ms - segment * PASO_RUTA) / PASO_RUTA;
        const [a, b] = [tiles[segment], tiles[segment + 1]];
        sprite.container.position.set(
          Math.round(a.cx + (b.cx - a.cx) * t),
          Math.round(a.cy + (b.cy - a.cy) * t) - hop(t),
        );
        sprite.container.zIndex = Math.max(depth(a.x, a.y), depth(b.x, b.y)) + 5;
      },
      finish: () => placeOn(sprite, last),
    };
    sprite.anim.update(0);
  }

  // Golpe del atacante (embestida o fogonazo) y, al llegar, reacción del objetivo: destello, sacudida,
  // barra con la vida nueva, número flotante y, si cae, parpadeo y desvanecimiento
  startAttack(action, now, reduced) {
    const attacker = this.unitSprites.get(action.unitId);
    const target = this.unitSprites.get(action.targetId);
    const to = this.tiles[action.targetPosition];
    if (!to) return;
    const from = attacker && this.tiles[attacker.cell];

    if (attacker && from) {
      const dx = to.cx - from.cx;
      const dy = to.cy - from.cy;
      const length = Math.hypot(dx, dy) || 1;
      if (attacker.unit.range === 1) {
        if (!reduced) {
          attacker.anim = {
            start: now,
            speed: this.speed,
            duration: GOLPE,
            update: (ms) => {
              const k = EMBESTIDA * lunge(ms / GOLPE);
              attacker.container.position.set(from.cx + Math.round((dx / length) * k), from.cy + Math.round((dy / length) * k));
            },
            finish: () => placeOn(attacker, from),
          };
        }
      } else {
        this.spawnMuzzle(from, Math.sign(dx) || 1, attacker.unit.heavy, now, reduced);
      }
    }

    this.spawnDamageNumber(to, action.damage, now + GOLPE / this.speed, reduced);
    if (!target) return;

    const { killed } = action;
    const hpBefore = killed ? target.unit.hp : Math.min(target.unit.maxHp, target.unit.hp + action.damage);
    const hpAfter = killed ? 0 : target.unit.hp;
    target.hpShown = hpBefore;
    drawHpBar(target.hp, { ...target.unit, hp: hpBefore });
    target.dying = killed;

    let struck = false;
    const strike = () => {
      if (struck) return;
      struck = true;
      target.hpShown = killed ? 0 : null;
      drawHpBar(target.hp, { ...target.unit, hp: hpAfter });
    };
    target.anim = {
      start: now,
      speed: this.speed,
      duration: GOLPE + REACCION + (killed ? MUERTE : 0),
      update: (ms) => {
        if (ms < GOLPE) return;
        strike();
        const reaction = ms - GOLPE;
        if (reaction < REACCION) {
          const t = reaction / REACCION;
          target.flash.visible = blink(t);
          target.container.x = to.cx + (reduced ? 0 : shake(t));
          return;
        }
        target.flash.visible = false;
        target.container.x = to.cx;
        if (killed) {
          const t = (reaction - REACCION) / MUERTE;
          target.container.alpha = 1 - easeOutCubic(t);
          target.container.visible = reduced || blink(t);
        }
      },
      finish: () => {
        strike();
        target.flash.visible = false;
        if (killed) {
          this.dying.delete(target);
          target.container.destroy({ children: true });
        } else {
          placeOn(target, to);
        }
      },
    };
  }

  // Fogonazo y humo junto al arma; la artillería, más grandes y a ras del cañón
  spawnMuzzle(tile, direction, heavy, now, reduced) {
    const x = tile.cx + direction * (heavy ? 18 : 12);
    const y = tile.cy - (heavy ? 10 : 30);
    const zIndex = depth(tile.x, tile.y) + 6;

    const flash = new Graphics()
      .star(0, 0, 6, heavy ? 11 : 7, heavy ? 4 : 3).fill(hex(PALETTE.muzzleFlash))
      .circle(0, 0, heavy ? 3 : 2).fill(hex(PALETTE.muzzleFlashCore));
    flash.position.set(x, y);
    flash.zIndex = zIndex + 1;
    this.addEffect(flash, now, GOLPE, () => {});

    const puffs = heavy ? 5 : 3;
    for (let i = 0; i < puffs; i++) {
      const radius = (heavy ? 7 : 4) + (i % 2);
      const offsetX = direction * (i * (heavy ? 6 : 4)) - (heavy ? 6 : 2);
      const puff = new Graphics()
        .circle(0, 0, radius).fill(hex(PALETTE.smoke))
        .circle(-radius / 3, radius / 3, radius / 2).fill(hex(PALETTE.smokeShade));
      const baseX = x + offsetX;
      const baseY = y - (i % 2) * 3;
      puff.position.set(baseX, baseY);
      puff.zIndex = zIndex;
      this.addEffect(puff, now + (i * 40) / this.speed, HUMO, (t) => {
        puff.alpha = 0.85 * (1 - t);
        if (reduced) return;
        puff.scale.set(1 + 0.8 * easeOutCubic(t));
        puff.position.set(Math.round(baseX + direction * 4 * t), Math.round(baseY - 8 * t));
      });
    }
  }

  // Número de daño: sube y se desvanece por encima de todo; sigue aunque llegue otra acción
  spawnDamageNumber(tile, damage, start, reduced) {
    const text = new Text({
      text: `-${damage}`,
      style: {
        fontFamily: 'Mako Pixel, monospace',
        fontSize: 18,
        fill: hex(PALETTE.damage),
        stroke: { color: hex(PALETTE.outline), width: 4 },
      },
    });
    text.anchor.set(0.5, 1);
    const baseY = tile.cy - 50;
    text.position.set(tile.cx, baseY);
    text.zIndex = Z_NUMEROS;
    this.addEffect(text, start, NUMERO_DANO, (t) => {
      text.alpha = t < 0.5 ? 1 : 1 - (t - 0.5) * 2;
      if (!reduced) text.y = Math.round(baseY - SUBIDA_NUMERO * easeOutCubic(t));
    });
  }

  addEffect(display, start, duration, update) {
    display.eventMode = 'none';
    display.visible = false;
    this.world.addChild(display);
    this.effects.push({ display, start, duration, update, speed: this.speed });
  }

  // Lleva al final las animaciones de la acción anterior (posición, destello, barra, caídas pendientes)
  finishActionAnimations() {
    for (const sprite of [...this.unitSprites.values(), ...this.dying]) {
      const { anim } = sprite;
      if (!anim) continue;
      sprite.anim = null;
      anim.finish();
    }
  }

  // Avanza animaciones y efectos en cada fotograma; sin ninguno activo, no hace nada
  tick = () => {
    const now = performance.now();
    for (const sprite of [...this.unitSprites.values(), ...this.dying]) {
      const { anim } = sprite;
      if (!anim) continue;
      // Tiempo transcurrido en ms a velocidad ×1: las duraciones de animations.js no se tocan
      const ms = (now - anim.start) * (anim.speed ?? 1);
      if (ms >= anim.duration) {
        sprite.anim = null;
        anim.finish();
      } else {
        anim.update(ms);
      }
    }
    if (this.effects.length === 0) return;
    this.effects = this.effects.filter((effect) => {
      const ms = (now - effect.start) * effect.speed;
      if (ms < 0) return true;
      if (ms >= effect.duration) {
        effect.display.destroy();
        return false;
      }
      effect.display.visible = true;
      effect.update(ms / effect.duration);
      return true;
    });
  };
}

// Figura en reposo sobre su casilla, pintada según su profundidad
const placeOn = (sprite, tile) => {
  sprite.container.position.set(tile.cx, tile.cy);
  sprite.container.zIndex = depth(tile.x, tile.y) + 5;
  sprite.container.visible = true;
};

// Contorno discontinuo: tramos de 6 px con huecos de 4 px sobre los cuatro lados del rombo
function drawDashedDiamond(g, points) {
  for (let side = 0; side < 4; side++) {
    const [x0, y0] = [points[side * 2], points[side * 2 + 1]];
    const [x1, y1] = [points[((side + 1) % 4) * 2], points[((side + 1) % 4) * 2 + 1]];
    const length = Math.hypot(x1 - x0, y1 - y0);
    for (let d = 0; d < length; d += 10) {
      const a = d / length;
      const b = Math.min(1, (d + 6) / length);
      g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a).lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b);
    }
  }
  g.stroke({ width: 2, color: HIGHLIGHT.preview.stroke, alpha: HIGHLIGHT.preview.alpha });
}

const insetDiamond = (cx, cy, inset) => [
  cx, cy - TILE_H / 2 + inset,
  cx + TILE_W / 2 - inset * 2, cy,
  cx, cy + TILE_H / 2 - inset,
  cx - TILE_W / 2 + inset * 2, cy,
];

function drawDecor(g, terrain, cx, cy, prismHeight, top) {
  if (terrain === 'bosque') {
    // Dos pinos pequeños
    for (const [dx, dy, s] of [[-9, -2, 1], [8, 3, 0.85]]) {
      const tx = cx + dx;
      const ty = cy + dy;
      g.rect(tx - 1.5, ty - 4 * s, 3, 6 * s).fill(0x4a3520);
      g.poly([tx, ty - 22 * s, tx + 8 * s, ty - 4 * s, tx - 8 * s, ty - 4 * s]).fill(hex(PALETTE.pine))
        .stroke({ width: 1, color: hex(PALETTE.pineShade) });
    }
  } else if (terrain === 'muro') {
    // Almenas sobre el borde frontal y juntas de piedra en las caras
    for (let i = -2; i <= 2; i += 2) {
      const bx = cx + i * 6;
      const by = cy + Math.abs(i) * -1.5 + 6;
      g.rect(bx - 3, by - 7, 6, 7).fill(shade(top, 1.1)).stroke({ width: 1, color: shade(top, 0.5) });
    }
    for (let h = 8; h < prismHeight; h += 9) {
      g.moveTo(cx - TILE_W / 2, cy + h).lineTo(cx, cy + TILE_H / 2 + h).lineTo(cx + TILE_W / 2, cy + h)
        .stroke({ width: 1, color: shade(top, 0.45), alpha: 0.6 });
    }
  } else if (terrain === 'castillo') {
    g.poly(insetDiamond(cx, cy, 6)).stroke({ width: 1, color: shade(top, 0.75), alpha: 0.8 });
  } else if (terrain === 'penasco') {
    g.poly([cx - 14, cy + 2, cx - 6, cy - 10, cx + 4, cy - 12, cx + 14, cy - 2, cx + 6, cy + 6, cx - 8, cy + 6])
      .fill(shade(top, 1.15)).stroke({ width: 1, color: shade(top, 0.5) });
  } else if (terrain === 'rampa') {
    for (const offset of [-6, 0, 6]) {
      g.moveTo(cx - 12 + offset, cy - 3 + offset / 2).lineTo(cx + 12 + offset, cy + 3 + offset / 2)
        .stroke({ width: 1, color: shade(top, 0.8), alpha: 0.6 });
    }
  }
}

function drawLadder(g, cx, cy) {
  const x0 = cx - 18;
  const yTop = cy - 4;
  const yBottom = cy + 26 + WALL_H;
  g.moveTo(x0, yTop).lineTo(x0 + 6, yBottom).moveTo(x0 + 8, yTop - 2).lineTo(x0 + 14, yBottom - 2)
    .stroke({ width: 2, color: 0xc89b5c });
  for (let t = 0.15; t < 1; t += 0.2) {
    const y = yTop + (yBottom - yTop) * t;
    const x = x0 + 6 * t;
    g.moveTo(x, y).lineTo(x + 8, y - 2).stroke({ width: 1.5, color: 0xc89b5c });
  }
}

// Texturas compartidas por tipo de unidad, en píxeles reales; el sprite las escala sin suavizado
// La silueta blanca (mismos píxeles, un solo color) es el destello al recibir un golpe
const figureTextures = new Map();
const figureTexture = (type, silhouette = false) => {
  const key = `${silhouette ? 'flash' : 'figure'}:${type}`;
  if (!figureTextures.has(key)) {
    const build = silhouette
      ? () => unitFigure(type).map(row => row.map(color => (color ? PALETTE.hitFlash : color)))
      : () => unitFigure(type);
    const texture = Texture.from(cachedCanvas(key, build));
    texture.source.scaleMode = 'nearest';
    figureTextures.set(key, texture);
  }
  return figureTextures.get(key);
};

function createUnitSprite(unit) {
  const colors = SIDE_COLORS[unit.player];
  const container = new Container();
  container.eventMode = 'none'; // los clics los recibe la casilla

  const base = new Graphics()
    .ellipse(0, 1, 15, 7).fill({ color: 0x000000, alpha: 0.4 })
    .ellipse(0, 0, 14, 6).stroke({ width: 2, color: colors.ring });

  const figure = new Sprite(figureTexture(unit.type));
  figure.anchor.set(0.5, 1);
  figure.scale.set(FIGURE_SCALE);
  figure.position.set(0, 4);

  const flash = new Sprite(figureTexture(unit.type, true));
  flash.anchor.set(0.5, 1);
  flash.scale.set(FIGURE_SCALE);
  flash.position.set(0, 4);
  flash.visible = false;

  const hp = new Graphics();
  container.addChild(base, figure, flash, hp);
  return { container, hp, flash };
}

function drawHpBar(g, unit) {
  const ratio = Math.max(0, unit.hp / unit.maxHp);
  const color = ratio <= 0.25 ? 0xe83838 : SIDE_COLORS[unit.player].hp;
  g.clear()
    .rect(-14, -46, 28, 5).fill(0x000000)
    .rect(-13, -45, 26 * ratio, 3).fill(color);
}
