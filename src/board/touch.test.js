import { describe, expect, it } from 'vitest';
import { resolveTap } from './touch';

const own = { id: 'a', player: '0', hasActed: false };
const ownActed = { id: 'b', player: '0', hasActed: true };
const enemy = { id: 'e', player: '1', hasActed: false };

// Estado base: México en turno, con `own` seleccionada; la casilla 10 es alcanzable y `enemy` está a tiro
const tap = (overrides) => resolveTap({
  index: 20,
  focus: null,
  unit: null,
  selected: own,
  currentPlayer: '0',
  humanTurn: true,
  reachable: [10],
  targets: ['e'],
  ...overrides,
}).type;

describe('resolveTap', () => {
  it('el primer toque sobre un enemigo atacable solo lo enfoca', () => {
    expect(tap({ index: 30, unit: enemy })).toBe('focus');
  });

  it('el segundo toque sobre el mismo enemigo ataca', () => {
    expect(tap({ index: 30, focus: 30, unit: enemy })).toBe('attack');
  });

  it('mover también pide dos toques', () => {
    expect(tap({ index: 10 })).toBe('focus');
    expect(tap({ index: 10, focus: 10 })).toBe('move');
  });

  it('tocar otra casilla entre los dos toques solo cambia el foco', () => {
    expect(tap({ index: 31, focus: 30, unit: { ...enemy, id: 'f' }, targets: ['e', 'f'] })).toBe('focus');
  });

  it('dos toques en una casilla donde no se puede actuar cancelan la selección', () => {
    expect(tap({ index: 50 })).toBe('focus');
    expect(tap({ index: 50, focus: 50 })).toBe('cancel');
  });

  it('un enemigo fuera de tiro se enfoca (pronóstico tras moverse) y el segundo toque no ataca', () => {
    expect(tap({ index: 40, unit: enemy, targets: [] })).toBe('focus');
    expect(tap({ index: 40, focus: 40, unit: enemy, targets: [] })).toBe('cancel');
  });

  it('una unidad propia se selecciona y se deselecciona con un solo toque', () => {
    expect(tap({ index: 5, unit: { ...own, id: 'c' } })).toBe('select');
    expect(tap({ index: 5, unit: own })).toBe('deselect');
    expect(tap({ index: 5, unit: { ...own, id: 'c' }, selected: null })).toBe('select');
  });

  it('una unidad propia que ya actuó solo se enfoca', () => {
    expect(tap({ index: 6, unit: ownActed })).toBe('focus');
  });

  it('en el turno de la IA tocar solo enfoca, aunque se repita', () => {
    expect(tap({ index: 30, focus: 30, unit: enemy, humanTurn: false, selected: null })).toBe('focus');
    expect(tap({ index: 5, unit: own, humanTurn: false, selected: null })).toBe('focus');
  });

  it('sin unidad seleccionada, el segundo toque en un enemigo no ataca', () => {
    expect(tap({ index: 30, focus: 30, unit: enemy, selected: null, targets: [] })).toBe('cancel');
  });
});
