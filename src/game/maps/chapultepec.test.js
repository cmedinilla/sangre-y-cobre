import { describe, expect, it } from 'vitest';
import { createInitialState } from '../ChapultepecGame';
import { neighbors } from '../grid';
import { computeDamage, stepCost } from '../rules';
import { coverage } from '../simulation';
import { createUnit } from '../units';
import { at } from '../testUtils';

// Infantería de EEUU sin escalas, para preguntar a las reglas por dónde se puede pasar
const infantry = createUnit('sonda', 'infanteriaUs', '1', 0);

// Casillas a las que se llega desde `start` sin límite de movimiento y sin contar unidades.
// `blocked` son casillas que se tratan como intransitables
const reachableFrom = (G, start, blocked = []) => {
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length > 0) {
    const current = queue.shift();
    for (const next of neighbors(current, G.map.width, G.map.height)) {
      if (seen.has(next) || blocked.includes(next)) continue;
      if (!Number.isFinite(stepCost(G, infantry, current, next))) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return seen;
};

const cellsWhere = (G, predicate) =>
  G.terrain.map((_, index) => index).filter(index => predicate(index % G.map.width, Math.floor(index / G.map.width), index));

describe('mapa de Chapultepec', () => {
  const G = createInitialState();
  const foot = at(G, 6, 15);
  const eastRamp = cellsWhere(G, (x, y, i) => x === 9 && G.terrain[i] === 'rampa');
  const mainRamp = cellsWhere(G, (x, y, i) => x <= 7 && y >= 4 && G.terrain[i] === 'rampa');

  it('tiene cinco franjas de altura que suben hacia el Castillo', () => {
    expect(G.map).toEqual({ width: 12, height: 16 });
    const rowHeights = Array.from({ length: 16 }, (_, y) => new Set(cellsWhere(G, (x, yy) => yy === y).map(i => G.elevation[i])));
    const expected = [4, 4, 4, 4, 3, 3, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0];
    rowHeights.forEach((heights, y) => expect([...heights], `fila ${y}`).toEqual([expected[y]]));
  });

  it('la rampa principal sube del pie del cerro a la puerta', () => {
    const reachable = reachableFrom(G, foot, eastRamp);
    expect(reachable.has(at(G, 5, 3))).toBe(true);
    expect(reachable.has(at(G, 6, 3))).toBe(true);
  });

  it('cada desnivel de la rampa principal tiene dos columnas contiguas de rampa', () => {
    // Pares de filas donde cambia la franja: (abajo, arriba)
    const boundaries = [[11, 10], [8, 7], [6, 5], [4, 3]];
    for (const [low, high] of boundaries) {
      const columns = Array.from({ length: 8 }, (_, x) => x).filter(x =>
        G.terrain[at(G, x, low)] === 'rampa' && G.terrain[at(G, x, high)] === 'rampa');
      const contiguous = columns.some(x => columns.includes(x + 1));
      expect(contiguous, `desnivel entre las filas ${low} y ${high}: columnas ${columns}`).toBe(true);
    }
  });

  it('la rampa este llega a la franja 3 sin pasar por la rampa principal', () => {
    expect(eastRamp.length).toBeGreaterThan(0);
    const reachable = reachableFrom(G, foot, mainRamp);
    const band3 = cellsWhere(G, (x, y, i) => G.elevation[i] === 3);
    expect(band3.some(cell => reachable.has(cell))).toBe(true);
    // Y no lleva a la puerta: la fila 4 bajo la puerta es rampa principal, bloqueada aquí
    expect(reachable.has(at(G, 5, 3))).toBe(false);
  });

  it('sin escalas, solo se entra al Castillo por la puerta', () => {
    expect(G.terrain.slice(at(G, 0, 3), at(G, 0, 4)).join(' ')).toBe(
      'penasco muro muro muro muro rampa rampa muro muro muro penasco penasco');
    const castle = cellsWhere(G, (x, y, i) => G.terrain[i] === 'castillo');
    const withoutGate = reachableFrom(G, foot, [at(G, 5, 3), at(G, 6, 3)]);
    expect(castle.some(cell => withoutGate.has(cell))).toBe(false);
    const withGate = reachableFrom(G, foot);
    expect(castle.every(cell => withGate.has(cell))).toBe(true);
  });

  it('el bosque junto a la puerta da cobertura', () => {
    for (const [x, y] of [[4, 4], [7, 4], [4, 5], [7, 5]]) expect(G.terrain[at(G, x, y)]).toBe('bosque');
    // Cadete (ataque 3) contra infantería US (defensa 2) a la misma altura: 3 + 2 - 2 - 1 de cobertura
    const H = {
      ...G,
      units: {
        c: createUnit('c', 'cadete', '0', at(G, 5, 4)),
        i: createUnit('i', 'infanteriaUs', '1', at(G, 4, 4)),
      },
    };
    expect(computeDamage(H, 'c', 'i')).toBe(2);
  });

  it('la artillería empieza donde puede disparar a la ladera sin moverse', () => {
    expect(G.units.mex_art_1.position).toBe(at(G, 4, 1));
    expect(G.units.mex_art_2.position).toBe(at(G, 7, 1));
    for (const id of ['mex_art_1', 'mex_art_2']) {
      expect(coverage(G, id).filter(({ y }) => y >= 4).length, id).toBeGreaterThan(0);
    }
  });

  it('el objetivo es el Caballero Alto y la partida dura 12 rondas', () => {
    expect(G.scenario.objectives).toEqual([at(G, 5, 1), at(G, 6, 1)]);
    expect(G.scenario.maxRounds).toBe(12);
  });
});
