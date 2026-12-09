import { describe, expect, it } from 'vitest';
import { UNIT_TYPES } from '../game/units';
import { PALETTE } from './palette';
import { ALL_LAYERS, FIGURE_SIZE, PORTRAIT_SIZE, UNIT_ART, unitFigure, unitPortrait } from './sprites';

describe('pixel art de unidades', () => {
  it('cada capa es rectangular', () => {
    for (const [name, layer] of Object.entries(ALL_LAYERS)) {
      const widths = new Set(layer.map(row => row.length));
      expect(widths.size, name).toBe(1);
    }
  });

  it('las capas caben en su lienzo', () => {
    for (const [name, layer] of Object.entries(ALL_LAYERS)) {
      const size = name.startsWith('PORTRAIT') || name.startsWith('FACE') ? PORTRAIT_SIZE : FIGURE_SIZE;
      expect(layer[0].length, name).toBe(size.width);
      expect(layer.length, name).toBeLessThanOrEqual(size.height);
    }
  });

  it('todo tipo de unidad tiene figura y retrato', () => {
    expect(Object.keys(UNIT_ART).sort()).toEqual(Object.keys(UNIT_TYPES).sort());
  });

  it('cada rol usado tiene color en la paleta', () => {
    for (const type of Object.keys(UNIT_ART)) {
      const figure = unitFigure(type);
      const portrait = unitPortrait(type);
      expect(figure).toHaveLength(FIGURE_SIZE.height);
      expect(portrait).toHaveLength(PORTRAIT_SIZE.height);
      const colors = new Set([...figure.flat(), ...portrait.flat()].filter(Boolean));
      for (const color of colors) expect(Object.values(PALETTE)).toContain(color);
    }
  });
});
