// src/game/grid.js
// Utilidades de la cuadrícula. El tablero es un array 1D indexado por fila: index = y * width + x

export const toCoord = (index, width) => ({ x: index % width, y: Math.floor(index / width) });

export const toIndex = (x, y, width) => y * width + x;

export const inBounds = (x, y, width, height) => x >= 0 && y >= 0 && x < width && y < height;

// Vecinos ortogonales (sin diagonales)
export const neighbors = (index, width, height) => {
  const { x, y } = toCoord(index, width);
  return [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]]
    .filter(([nx, ny]) => inBounds(nx, ny, width, height))
    .map(([nx, ny]) => toIndex(nx, ny, width));
};

// Distancia Manhattan
export const distance = (a, b, width) => {
  const ca = toCoord(a, width);
  const cb = toCoord(b, width);
  return Math.abs(ca.x - cb.x) + Math.abs(ca.y - cb.y);
};

// Celdas intermedias de la línea recta entre a y b (Bresenham), sin incluir los extremos
export const lineBetween = (a, b, width) => {
  let { x: x0, y: y0 } = toCoord(a, width);
  const { x: x1, y: y1 } = toCoord(b, width);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  const cells = [];

  while (x0 !== x1 || y0 !== y1) {
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
    if (x0 !== x1 || y0 !== y1) cells.push(toIndex(x0, y0, width));
  }
  return cells;
};
