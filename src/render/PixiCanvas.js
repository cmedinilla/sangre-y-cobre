// src/render/PixiCanvas.js
// Renderizador isométrico con PixiJS. Solo dibuja: no conoce las reglas ni modifica el estado del juego.
// El tablero de React le pasa el estado con `render()` y recibe la interacción por callbacks.

import { Application, Container, Graphics, Polygon, Text } from 'pixi.js';
import {
  BASE_H, TILE_H, TILE_W, WALL_H,
  depth, diamond, gridToScreen, prismOutline, tileLift, worldBounds,
} from './iso';

const TERRAIN_COLORS = {
  planicie: 0x6b8f3a,
  rampa: 0xa08560,
  bosque: 0x3d6b2c,
  castillo: 0x9a8f80,
  muro: 0x6a625a,
  penasco: 0x5c534a,
};
const OBJECTIVE_COLOR = 0xb8a274;

const SIDE_COLORS = {
  '0': { body: 0x006847, trim: 0xf4f4f4, accent: 0xce1126 }, // México
  '1': { body: 0x3c3b6e, trim: 0xf4f4f4, accent: 0xb22234 }, // EEUU
};

const UNIT_GLYPHS = {
  cadete: 'C', infanteriaMx: 'L', artilleria: 'A', infanteriaUs: 'I', tirador: 'T', escalador: 'E',
};

const HIGHLIGHT = {
  reachable: { fill: 0x50a0ff, alpha: 0.4, stroke: 0x9ccaff },
  target: { stroke: 0xff4040 },
  selected: { stroke: 0xffd800 },
  hover: { stroke: 0xffffff },
};

const PIXEL_FONT = '"Mako Pixel", "Silkscreen", monospace';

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
    this.mapKey = null;
    this.destroyed = false;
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
    element.appendChild(app.canvas);

    this.world = new Container({ sortableChildren: true });
    app.stage.addChild(this.world);
    this.hover = new Graphics();
    this.world.addChild(this.hover);

    if (this.pending) this.render(this.pending);
  }

  destroy() {
    this.destroyed = true;
    if (!this.app) return;
    this.app.canvas.removeEventListener('contextmenu', this.handleContextMenu);
    this.app.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    this.app.destroy(true, { children: true });
    this.app = null;
  }

  setCallbacks(callbacks) {
    this.callbacks = callbacks;
  }

  handleContextMenu = (event) => {
    event.preventDefault();
    this.callbacks.onCancel?.();
  };

  handlePointerLeave = () => this.setHover(null);

  // view: { G, reachable: number[], targets: unitId[], selectedPosition: number | null }
  render(view) {
    if (!this.app) {
      this.pending = view;
      return;
    }
    const { G } = view;
    const mapKey = `${G.map.width}x${G.map.height}:${G.terrain.join()}`;
    if (mapKey !== this.mapKey) this.buildTerrain(G);
    this.mapKey = mapKey;
    this.drawOverlays(view);
    this.drawUnits(view);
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
      container.on('pointertap', (event) => {
        if (event.button === 0) this.callbacks.onCellClick?.(index);
      });
      container.on('pointerover', () => this.setHover(index));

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

  drawOverlays({ G, reachable, targets, selectedPosition }) {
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
    });
  }

  drawUnits({ G }) {
    const alive = new Set();
    for (const unit of Object.values(G.units)) {
      if (unit.hp <= 0 || unit.position === null || unit.position === undefined) continue;
      alive.add(unit.id);
      let sprite = this.unitSprites.get(unit.id);
      if (!sprite) {
        sprite = createUnitSprite(unit);
        this.unitSprites.set(unit.id, sprite);
        this.world.addChild(sprite.container);
      }
      const tile = this.tiles[unit.position];
      sprite.container.position.set(tile.cx, tile.cy);
      sprite.container.zIndex = depth(tile.x, tile.y) + 5;
      sprite.container.alpha = unit.hasActed ? 0.5 : 1;
      drawHpBar(sprite.hp, unit);
    }
    for (const [id, sprite] of this.unitSprites) {
      if (alive.has(id)) continue;
      sprite.container.destroy({ children: true });
      this.unitSprites.delete(id);
    }
  }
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
      g.poly([tx, ty - 22 * s, tx + 8 * s, ty - 4 * s, tx - 8 * s, ty - 4 * s]).fill(0x24461c)
        .stroke({ width: 1, color: 0x14260f });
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

function createUnitSprite(unit) {
  const colors = SIDE_COLORS[unit.player];
  const container = new Container();
  container.eventMode = 'none'; // los clics los recibe la casilla

  const body = new Graphics()
    .ellipse(0, 2, 13, 6).fill({ color: 0x000000, alpha: 0.35 })
    .roundRect(-10, -30, 20, 30, 4).fill(colors.body).stroke({ width: 2, color: colors.trim })
    .rect(-10, -30, 20, 5).fill(colors.accent);

  const glyph = new Text({
    text: UNIT_GLYPHS[unit.type] ?? unit.short[0],
    style: { fontFamily: PIXEL_FONT, fontSize: 14, fontWeight: '700', fill: 0xffffff, stroke: { color: 0x000000, width: 3 } },
  });
  glyph.anchor.set(0.5);
  glyph.position.set(0, -13);

  const hp = new Graphics();
  container.addChild(body, glyph, hp);
  return { container, hp };
}

function drawHpBar(g, unit) {
  const ratio = Math.max(0, unit.hp / unit.maxHp);
  const color = ratio <= 0.25 ? 0xe83838 : unit.player === '0' ? 0x5ce46c : 0xff9f43;
  g.clear()
    .rect(-14, -40, 28, 5).fill(0x000000)
    .rect(-13, -39, 26 * ratio, 3).fill(color);
}
