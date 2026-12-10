import { describe, expect, it } from 'vitest';
import { ChapultepecGame } from './ChapultepecGame';
import { coverage, formatThreatMap, simulateMatch, threatMap } from './simulation';
import { at, makeState } from './testUtils';

// Partida con un estado pequeño en lugar del mapa de Chapultepec
const gameWith = (stateOptions) => ({ ...ChapultepecGame, setup: () => makeState(stateOptions) });

describe('simulateMatch', () => {
  it('si nadie actúa, México gana por resistencia al final de la última ronda', () => {
    const result = simulateMatch({
      policies: { 0: 'pasivo', 1: 'pasivo' },
      game: gameWith({
        width: 3, height: 1, maxRounds: 3,
        units: [['mx', 'cadete', '0', 0, 0], ['us', 'infanteriaUs', '1', 2, 0]],
      }),
    });
    expect(result).toMatchObject({ winner: '0', reason: 'resistencia', rounds: 3, firstAttackRound: null, ladders: 0 });
  });

  it('cuenta ataques, daño y bajas por tipo de unidad', () => {
    // Infantería US (ataque 4) contra un cadete (10 HP, defensa 4) en la planicie: 2 de daño por ataque
    const result = simulateMatch({
      policies: { 0: 'pasivo', 1: 'ia' },
      game: gameWith({
        width: 3, height: 1, maxRounds: 12,
        units: [['mx', 'cadete', '0', 0, 0], ['us', 'infanteriaUs', '1', 2, 0]],
      }),
    });
    expect(result).toMatchObject({ winner: '1', reason: 'eliminacion', rounds: 5, firstAttackRound: 1 });
    expect(result.byType).toEqual(expect.arrayContaining([
      { type: 'infanteriaUs', player: '1', units: 1, attacks: 5, damage: 10, kills: 1, losses: 0 },
      { type: 'cadete', player: '0', units: 1, attacks: 0, damage: 0, kills: 0, losses: 1 },
    ]));
  });

  it('juega el mapa de Chapultepec hasta el final', () => {
    const result = simulateMatch();
    expect(['0', '1']).toContain(result.winner);
    expect(result.rounds).toBeLessThanOrEqual(12);
  });
});

describe('threatMap', () => {
  it('suma el mejor ataque de cada unidad, moviéndose si hace falta', () => {
    // Cadete (ataque 3) contra un Asalto con escalas (defensa 2): 3 de daño. Mueve 2 casillas
    const G = makeState({
      width: 5, height: 1,
      units: [['mx', 'cadete', '0', 0, 0]],
      overrides: { '4,0': { terrain: 'penasco' } },
    });
    const map = threatMap(G);
    expect(map[at(G, 1, 0)]).toBe(3);
    expect(map[at(G, 3, 0)]).toBe(3);
    expect(map[at(G, 4, 0)]).toBeNull();
  });

  it('marca muros e impasables en el texto', () => {
    const G = makeState({ width: 2, height: 1, overrides: { '0,0': { terrain: 'muro' }, '1,0': { terrain: 'penasco' } } });
    expect(formatThreatMap(G, threatMap(G))).toBe('     0   1\n 0   0W ##');
  });
});

describe('coverage', () => {
  it('lista las casillas a tiro sin moverse, respetando el alcance mínimo y máximo', () => {
    // Artillería: alcance 2 a 4
    const G = makeState({ width: 6, height: 1, units: [['art', 'artilleria', '0', 0, 0]] });
    expect(coverage(G, 'art')).toEqual([{ x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }]);
  });
});
