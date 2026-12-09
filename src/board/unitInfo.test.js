import { describe, expect, it } from 'vitest';
import { makeState, at } from '../game/testUtils';
import { describeBreakdown, describeTile, unitStatus } from './unitInfo';

describe('textos del panel', () => {
  it('estado de la unidad en el turno', () => {
    expect(unitStatus({ hasMoved: false, hasActed: false })).toBe('Puede moverse');
    expect(unitStatus({ hasMoved: true, hasActed: false })).toBe('Ya se movió');
    expect(unitStatus({ hasMoved: true, hasActed: true })).toBe('Ya actuó');
  });

  it('describe la casilla con altura, cobertura y objetivo', () => {
    const G = makeState({ width: 2, height: 1, units: [], overrides: { '1,0': { terrain: 'bosque', elevation: 2 } } });
    G.scenario.objectives = [at(G, 1, 0)];
    expect(describeTile(G, at(G, 0, 0))).toBe('Planicie · altura 0');
    expect(describeTile(G, at(G, 1, 0))).toBe('Bosque · altura 2 · cobertura +1 · objetivo');
  });

  it('desglose en una línea, sin términos en cero', () => {
    expect(describeBreakdown({ attack: 5, base: 2, height: 1, defense: 2, cover: 1 }))
      .toBe('Ataque 5 + base 2 + altura 1 − defensa 2 − cobertura 1');
    expect(describeBreakdown({ attack: 3, base: 2, height: -1, defense: 4, cover: 0 }))
      .toBe('Ataque 3 + base 2 − altura 1 − defensa 4');
  });
});
