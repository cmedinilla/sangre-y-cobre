// src/render/iso.js
// Geometría isométrica pura (sin Pixi) para poder probarla con Vitest.
// La casilla (0, 0) queda al fondo; la fila 0 (el Castillo) se ve arriba y EEUU llega desde el frente.

export const TILE_W = 64; // ancho del rombo
export const TILE_H = 32; // alto del rombo (proporción 2:1)
export const LEVEL_H = 14; // píxeles por nivel de altura
export const BASE_H = 10; // grosor del suelo bajo el nivel 0
export const WALL_H = 18; // los muros sobresalen por encima de su casilla

// Altura visual de la cara superior de una casilla
export const tileLift = (elevation, terrain) => elevation * LEVEL_H + (terrain === 'muro' ? WALL_H : 0);

// Centro de la cara superior de la casilla (x, y) a la altura `lift`, relativo al origen del mundo
export const gridToScreen = (x, y, lift = 0) => ({
  x: (x - y) * (TILE_W / 2),
  y: (x + y) * (TILE_H / 2) - lift,
});

// Orden de pintado: lo del fondo primero. Las unidades usan un desplazamiento para ir sobre su casilla.
export const depth = (x, y) => (x + y) * 10;

// Vértices del rombo superior centrado en (cx, cy): arriba, derecha, abajo, izquierda
export const diamond = (cx, cy) => [
  cx, cy - TILE_H / 2,
  cx + TILE_W / 2, cy,
  cx, cy + TILE_H / 2,
  cx - TILE_W / 2, cy,
];

// Contorno completo del prisma (cara superior + laterales hasta el suelo), para el área de clic
export const prismOutline = (cx, cy, height) => [
  cx, cy - TILE_H / 2,
  cx + TILE_W / 2, cy,
  cx + TILE_W / 2, cy + height,
  cx, cy + TILE_H / 2 + height,
  cx - TILE_W / 2, cy + height,
  cx - TILE_W / 2, cy,
];

// Tamaño del lienzo necesario para un mapa y desplazamiento del origen para centrarlo
export const worldBounds = (width, height, maxLift, padding = { top: 56, side: 16, bottom: 16 }) => {
  const halfW = TILE_W / 2;
  const left = -(height - 1) * halfW - halfW;
  const right = (width - 1) * halfW + halfW;
  const top = -TILE_H / 2 - maxLift;
  const bottom = (width + height - 2) * (TILE_H / 2) + TILE_H / 2 + BASE_H;
  return {
    width: Math.ceil(right - left + padding.side * 2),
    height: Math.ceil(bottom - top + padding.top + padding.bottom),
    originX: Math.ceil(-left + padding.side),
    originY: Math.ceil(-top + padding.top),
  };
};
