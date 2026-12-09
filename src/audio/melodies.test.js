import { describe, expect, it } from 'vitest';
import { MENU_THEME, SIDE_THEME, THEMES, midiToFrequency, parseMelody, parseToken, totalBeats } from './melodies';

describe('notación de las melodías', () => {
  it('alturas', () => {
    expect(parseToken('A4/4').midi).toBe(69);
    expect(parseToken('C5/8').midi).toBe(72);
    expect(parseToken('F#5/8').midi).toBe(78);
    expect(parseToken('Bb3/4').midi).toBe(58);
    expect(midiToFrequency(69)).toBe(440);
  });

  it('duraciones en negras, con puntillo', () => {
    expect(parseToken('C5/1').beats).toBe(4);
    expect(parseToken('C5/8').beats).toBe(0.5);
    expect(parseToken('C5/16').beats).toBe(0.25);
    expect(parseToken('E5/2.').beats).toBe(3);
  });

  it('silencios y percusión', () => {
    expect(parseToken('R/4')).toEqual({ midi: null, beats: 1, kind: 'rest' });
    expect(parseToken('x/8')).toEqual({ midi: null, beats: 0.5, kind: 'hit' });
    expect(() => parseToken('H5/4')).toThrow();
  });

  it('ignora las barras de compás', () => {
    expect(parseMelody('C5/4 | D5/4').map(n => n.midi)).toEqual([72, 74]);
  });

  it('los temas de fondo duran compases enteros y todas sus voces lo mismo', () => {
    for (const name of [MENU_THEME, ...Object.values(SIDE_THEME)]) {
      const { voices, beatsPerBar } = THEMES[name];
      const lengths = Object.values(voices).map(text => totalBeats(parseMelody(text)));
      expect(lengths[0] % beatsPerBar).toBe(0);
      expect(new Set(lengths).size).toBe(1);
    }
  });

  it('todos los temas se pueden leer', () => {
    for (const theme of Object.values(THEMES)) {
      for (const text of Object.values(theme.voices)) expect(parseMelody(text).length).toBeGreaterThan(0);
    }
  });
});
