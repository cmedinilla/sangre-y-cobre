// Utilidades para construir estados de prueba pequeños
import { createInitialState } from './ChapultepecGame';
import { toIndex } from './grid';

// `overrides` mapea "x,y" a { terrain, elevation }
export const makeState = ({ width = 5, height = 5, units = [], overrides = {}, objectives, maxRounds } = {}) => {
  const terrain = Array(width * height).fill('planicie');
  const elevation = Array(width * height).fill(0);
  Object.entries(overrides).forEach(([key, tile]) => {
    const [x, y] = key.split(',').map(Number);
    const index = toIndex(x, y, width);
    if (tile.terrain) terrain[index] = tile.terrain;
    if (tile.elevation !== undefined) elevation[index] = tile.elevation;
  });
  return createInitialState({ width, height, terrain, elevation, units, objectives, maxRounds });
};

export const at = (G, x, y) => toIndex(x, y, G.map.width);
