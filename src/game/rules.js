// src/game/rules.js
// Reglas tácticas puras: movimiento, alcance, línea de visión y daño.
// Las usan tanto los moves (validación) como el tablero (resaltado y pronóstico).

import { distance, lineBetween, neighbors } from './grid';

export const TERRAIN = {
  planicie: { label: 'Planicie', moveCost: 1, cover: 0, passable: true,  blocksSight: false },
  rampa:    { label: 'Rampa',    moveCost: 1, cover: 0, passable: true,  blocksSight: false },
  bosque:   { label: 'Bosque',   moveCost: 2, cover: 1, passable: true,  blocksSight: false },
  castillo: { label: 'Castillo', moveCost: 1, cover: 1, passable: true,  blocksSight: false },
  // Los muros solo se cruzan con escalas (ver canUseWall); quien está encima queda al descubierto
  muro:     { label: 'Muro',     moveCost: 2, cover: 0, passable: false, blocksSight: true },
  penasco:  { label: 'Peñasco',  moveCost: 0, cover: 0, passable: false, blocksSight: false },
};

// Subir un nivel cuesta 1 punto extra; no se puede subir más de un nivel por paso.
// Solo se cambia de nivel entre dos rampas o entrando o saliendo de un muro (ver changesLevel): el resto es acantilado
const CLIMB_COST = 1;
const MAX_CLIMB = 1;
const BASE_DAMAGE = 2;

// Una unidad con escalas sube a cualquier muro; el resto de su bando solo donde ya hay una escala
export const canUseWall = (G, unit, index) =>
  G.terrain[index] === 'muro' && (unit.climbsWalls || G.ladders[index] === unit.player);

// Un desnivel se cruza (subiendo o bajando) solo de rampa a rampa o por un muro (con escalas); si no, es un acantilado
const changesLevel = (G, from, to) =>
  (G.terrain[from] === 'rampa' && G.terrain[to] === 'rampa') || G.terrain[from] === 'muro' || G.terrain[to] === 'muro';

// Costo de que `unit` entre a `to` desde `from`, o Infinity si no puede
export const stepCost = (G, unit, from, to) => {
  const terrain = TERRAIN[G.terrain[to]];
  if (!terrain.passable && !canUseWall(G, unit, to)) return Infinity;
  const climb = G.elevation[to] - G.elevation[from];
  if (climb > MAX_CLIMB) return Infinity;
  if (climb !== 0 && !changesLevel(G, from, to)) return Infinity;
  return terrain.moveCost + (climb > 0 ? climb * CLIMB_COST : 0);
};

// Búsqueda de costo mínimo (Dijkstra) desde la casilla de la unidad: costo y predecesor de cada casilla.
// Se puede atravesar a aliados pero no a enemigos. Los vecinos van en orden fijo y el orden por costo es
// estable, así que los empates se resuelven siempre igual
const searchMoves = (G, unitId) => {
  const unit = G.units[unitId];
  const { width, height } = G.map;
  const cost = new Map([[unit.position, 0]]);
  const prev = new Map();
  const frontier = [[unit.position, 0]];

  while (frontier.length > 0) {
    frontier.sort((a, b) => a[1] - b[1]);
    const [current, spent] = frontier.shift();
    if (spent > cost.get(current)) continue;

    for (const next of neighbors(current, width, height)) {
      const occupant = G.cells[next] && G.units[G.cells[next]];
      if (occupant && occupant.player !== unit.player) continue;
      const total = spent + stepCost(G, unit, current, next);
      if (total > unit.movement) continue;
      if (cost.has(next) && cost.get(next) <= total) continue;
      cost.set(next, total);
      prev.set(next, current);
      frontier.push([next, total]);
    }
  }
  return { cost, prev };
};

// Casillas donde la unidad puede terminar su movimiento: no se puede terminar en una casilla ocupada
export const reachableCells = (G, unitId) =>
  [...searchMoves(G, unitId).cost.keys()].filter(index => G.cells[index] === null);

// Ruta de menor costo hasta `toIndex`: [origen, ..., destino], o null si no es una casilla alcanzable
export const movePath = (G, unitId, toIndex) => {
  if (!reachableCells(G, unitId).includes(toIndex)) return null;
  const { prev } = searchMoves(G, unitId);
  const path = [toIndex];
  while (prev.has(path[0])) path.unshift(prev.get(path[0]));
  return path;
};

// Alcance efectivo: las unidades a distancia ganan +1 si disparan desde más alto
export const attackRange = (G, attacker, fromIndex = attacker.position, targetIndex) => {
  const higher = targetIndex !== undefined && G.elevation[fromIndex] > G.elevation[targetIndex];
  return attacker.range > 1 && higher ? attacker.range + 1 : attacker.range;
};

// Una casilla intermedia bloquea la vista si es un muro o si está más alta que ambos extremos
export const hasLineOfSight = (G, from, to) => {
  const top = Math.max(G.elevation[from], G.elevation[to]);
  return lineBetween(from, to, G.map.width).every(index =>
    !TERRAIN[G.terrain[index]].blocksSight && G.elevation[index] <= top
  );
};

export const canAttack = (G, attackerId, targetId) => {
  const attacker = G.units[attackerId];
  const target = G.units[targetId];
  if (!attacker || !target || attacker.player === target.player) return false;
  if (attacker.heavy && attacker.hasMoved) return false;
  const dist = distance(attacker.position, target.position, G.map.width);
  if (dist < attacker.minRange) return false;
  if (dist > attackRange(G, attacker, attacker.position, target.position)) return false;
  return dist === 1 || hasLineOfSight(G, attacker.position, target.position);
};

export const attackTargets = (G, attackerId) =>
  Object.keys(G.units).filter(targetId => canAttack(G, attackerId, targetId));

// Términos del daño determinista: ataque + base + ventaja de altura - defensa - cobertura (mínimo 1).
// Es la única fuente del daño: el ataque y el pronóstico de la interfaz salen de aquí
export const damageBreakdown = (G, attackerId, targetId) => {
  const attacker = G.units[attackerId];
  const target = G.units[targetId];
  const height = Math.sign(G.elevation[attacker.position] - G.elevation[target.position]);
  const cover = TERRAIN[G.terrain[target.position]].cover;
  const terms = { attack: attacker.attack, base: BASE_DAMAGE, height, defense: target.defense, cover };
  return { ...terms, total: Math.max(1, terms.attack + terms.base + terms.height - terms.defense - terms.cover) };
};

export const computeDamage = (G, attackerId, targetId) => damageBreakdown(G, attackerId, targetId).total;

// Estado hipotético con la unidad en `cell` (moverse cuenta como `hasMoved`); no toca G
export const withUnitAt = (G, unitId, cell) => {
  const unit = G.units[unitId];
  const moved = { ...unit, position: cell, hasMoved: unit.hasMoved || cell !== unit.position };
  return { ...G, units: { ...G.units, [unitId]: moved } };
};

// Mejor casilla alcanzable desde donde atacar a un objetivo que hoy no está a tiro: más daño y, si empatan,
// menos pasos (el resto del empate, por índice). null si la unidad ya se movió, ya lo tiene a tiro o no llega
export const bestAttackFrom = (G, unitId, targetId) => {
  const unit = G.units[unitId];
  if (!unit || !G.units[targetId] || unit.hasMoved || canAttack(G, unitId, targetId)) return null;
  let best = null;
  for (const cell of reachableCells(G, unitId).sort((a, b) => a - b)) {
    const H = withUnitAt(G, unitId, cell);
    if (!canAttack(H, unitId, targetId)) continue;
    const breakdown = damageBreakdown(H, unitId, targetId);
    const steps = movePath(G, unitId, cell).length - 1;
    if (!best || breakdown.total > best.breakdown.total || (breakdown.total === best.breakdown.total && steps < best.steps)) {
      best = { cell, breakdown, steps };
    }
  }
  return best && { cell: best.cell, breakdown: best.breakdown };
};

export const unitsOf = (G, player) => Object.values(G.units).filter(unit => unit.player === player);

export const ATTACKER = '1';
export const DEFENDER = '0';

export const currentRound = (ctx) => Math.ceil(ctx.turn / 2);

// Condiciones de victoria del escenario:
// EEUU gana si ocupa el objetivo o elimina a los defensores; México, si resiste todas las rondas o elimina a EEUU
export const checkVictory = (G, ctx) => {
  const onObjective = G.scenario.objectives.some(index => G.units[G.cells[index]]?.player === ATTACKER);
  if (onObjective) return { winner: ATTACKER, reason: 'castillo' };
  if (unitsOf(G, DEFENDER).length === 0) return { winner: ATTACKER, reason: 'eliminacion' };
  if (unitsOf(G, ATTACKER).length === 0) return { winner: DEFENDER, reason: 'eliminacion' };
  if (currentRound(ctx) > G.scenario.maxRounds) return { winner: DEFENDER, reason: 'resistencia' };
};
