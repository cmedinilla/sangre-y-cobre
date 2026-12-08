import { describe, expect, it } from 'vitest';
import { distance, lineBetween, neighbors, toCoord, toIndex } from './grid';

describe('grid', () => {
  it('convierte entre índice y coordenadas', () => {
    expect(toCoord(13, 8)).toEqual({ x: 5, y: 1 });
    expect(toIndex(5, 1, 8)).toBe(13);
  });

  it('devuelve solo vecinos dentro del tablero', () => {
    expect(neighbors(0, 4, 4).sort()).toEqual([1, 4]);
    expect(neighbors(5, 4, 4).sort((a, b) => a - b)).toEqual([1, 4, 6, 9]);
  });

  it('mide distancia Manhattan', () => {
    expect(distance(toIndex(0, 0, 8), toIndex(3, 2, 8), 8)).toBe(5);
  });

  it('traza la línea sin incluir los extremos', () => {
    expect(lineBetween(toIndex(0, 0, 5), toIndex(3, 0, 5), 5)).toEqual([1, 2]);
    expect(lineBetween(toIndex(0, 0, 5), toIndex(1, 0, 5), 5)).toEqual([]);
  });
});
