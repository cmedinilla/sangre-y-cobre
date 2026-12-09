// src/art/pixelCanvas.js
// Convierte una matriz de colores en un <canvas> a tamaño real. Pixi y React lo escalan sin suavizado.

const cache = new Map();

export const pixelsToCanvas = (pixels) => {
  const height = pixels.length;
  const width = pixels[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  pixels.forEach((row, y) => row.forEach((color, x) => {
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  }));
  return canvas;
};

// Un canvas por clave (p. ej. "figure:cadete"): las texturas se comparten entre unidades del mismo tipo
export const cachedCanvas = (key, build) => {
  if (!cache.has(key)) cache.set(key, pixelsToCanvas(build()));
  return cache.get(key);
};
