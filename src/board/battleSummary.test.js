import { describe, expect, it } from 'vitest';
import { battleSummary, endingHeadline } from './battleSummary';

const NAMES = { '0': 'México', '1': 'EEUU' };

describe('titular del final', () => {
  it('con IA, desde el bando humano', () => {
    // Humano México (IA EEUU)
    expect(endingHeadline({ winner: '1' }, '1', NAMES)).toEqual({ kind: 'derrota', text: 'Derrota' });
    expect(endingHeadline({ winner: '0' }, '1', NAMES)).toEqual({ kind: 'victoria', text: 'Victoria' });
    // Humano EEUU (IA México)
    expect(endingHeadline({ winner: '1' }, '0', NAMES)).toEqual({ kind: 'victoria', text: 'Victoria' });
    expect(endingHeadline({ winner: '0' }, '0', NAMES).kind).toBe('derrota');
  });

  it('en dos jugadores, victoria del bando ganador', () => {
    expect(endingHeadline({ winner: '0' }, null, NAMES)).toEqual({ kind: 'victoria', text: 'Victoria de México' });
    expect(endingHeadline({ winner: '1' }, null, NAMES).text).toBe('Victoria de EEUU');
  });
});

describe('resumen de la batalla', () => {
  const initial = [
    ['m1', 'cadete', '0', 0, 0], ['m2', 'cadete', '0', 1, 0], ['m3', 'cadete', '0', 2, 0],
    ['u1', 'tirador', '1', 0, 5], ['u2', 'tirador', '1', 1, 5],
  ];

  it('bajas contra las unidades iniciales, escalas y rondas', () => {
    const G = { units: { m2: { player: '0' }, u1: { player: '1' }, u2: { player: '1' } }, ladders: { 12: '1', 30: '1' } };
    expect(battleSummary(G, 8, initial)).toEqual({ rounds: 8, losses: { '0': 2, '1': 0 }, ladders: 2 });
  });

  it('sin bajas ni escalas', () => {
    const G = { units: { m1: { player: '0' }, m2: { player: '0' }, m3: { player: '0' }, u1: { player: '1' }, u2: { player: '1' } }, ladders: {} };
    expect(battleSummary(G, 12, initial)).toEqual({ rounds: 12, losses: { '0': 0, '1': 0 }, ladders: 0 });
  });
});
