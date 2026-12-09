import { describe, expect, it } from 'vitest';
import { LEVEL_H, TILE_H, TILE_W, WALL_H, depth, gridToScreen, tileLift, worldBounds } from './iso';

describe('proyección isométrica', () => {
  it('coloca el origen en (0, 0) y avanza en rombo', () => {
    expect(gridToScreen(0, 0)).toEqual({ x: 0, y: 0 });
    expect(gridToScreen(1, 0)).toEqual({ x: TILE_W / 2, y: TILE_H / 2 });
    expect(gridToScreen(0, 1)).toEqual({ x: -TILE_W / 2, y: TILE_H / 2 });
  });

  it('eleva la casilla según su altura', () => {
    expect(gridToScreen(2, 3, 28).y).toBe(gridToScreen(2, 3).y - 28);
    expect(tileLift(2, 'planicie')).toBe(2 * LEVEL_H);
    expect(tileLift(4, 'muro')).toBe(4 * LEVEL_H + WALL_H);
  });

  it('pinta primero lo del fondo', () => {
    expect(depth(0, 0)).toBeLessThan(depth(1, 0));
    expect(depth(5, 5)).toBeLessThan(depth(11, 15));
  });

  it('el lienzo contiene todas las casillas', () => {
    const bounds = worldBounds(12, 16, 4 * LEVEL_H + WALL_H);
    for (const [x, y] of [[0, 0], [11, 0], [0, 15], [11, 15]]) {
      const p = gridToScreen(x, y);
      expect(p.x + bounds.originX - TILE_W / 2).toBeGreaterThanOrEqual(0);
      expect(p.x + bounds.originX + TILE_W / 2).toBeLessThanOrEqual(bounds.width);
      expect(p.y + bounds.originY + TILE_H / 2).toBeLessThanOrEqual(bounds.height);
    }
    expect(gridToScreen(0, 0, 4 * LEVEL_H + WALL_H).y + bounds.originY - TILE_H / 2).toBeGreaterThanOrEqual(0);
  });
});
