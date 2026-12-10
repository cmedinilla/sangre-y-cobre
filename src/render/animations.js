// src/render/animations.js
// Duraciones y curvas de las animaciones del tablero. Puro (sin Pixi): lo usan el renderizador y Board.jsx,
// que espera a que termine la animación de cada acción de la IA antes de anunciar la siguiente.

// Duraciones (ms) a velocidad ×1
export const PASO_RUTA = 120; // cada casilla de la ruta
export const SALTO_PASO = 3; // px de altura del salto en cada paso
export const GOLPE = 180; // embestida (ida y vuelta) o fogonazo, hasta que el golpe llega al objetivo
export const EMBESTIDA = 8; // px que avanza hacia el objetivo
export const CONTACTO = GOLPE / 2; // la embestida llega a su punto más lejano (el audio suena aquí)
export const REACCION = 260; // destello y sacudida del objetivo
export const SACUDIDA = 2; // px de la sacudida
export const MUERTE = 380; // parpadeo y desvanecimiento de la unidad caída
export const NUMERO_DANO = 900; // número flotante: sube y se desvanece (no cuenta en la duración de la acción)
export const SUBIDA_NUMERO = 16; // px que sube el número
export const HUMO = 600; // el humo se disipa sin bloquear (no cuenta en la duración de la acción)

// Las duraciones de arriba son a velocidad ×1. La velocidad del juego (×1, ×2, ×4) las divide
export const scaled = (ms, speed = 1) => ms / speed;

// Duración de la animación de una acción de G.lastAction a la velocidad dada, sin el número flotante ni el humo
export const actionDuration = (action, speed = 1) => {
  if (!action) return 0;
  if (action.type === 'move') return scaled(PASO_RUTA * Math.max(0, (action.path?.length ?? 1) - 1), speed);
  if (action.type === 'attack') return scaled(GOLPE + REACCION + (action.killed ? MUERTE : 0), speed);
  return 0;
};

export const clamp01 = (t) => Math.min(1, Math.max(0, t));
export const easeOutCubic = (t) => 1 - (1 - clamp01(t)) ** 3;

// Altura del salto en un paso (t de 0 a 1): sube y baja, en píxeles enteros
export const hop = (t, height = SALTO_PASO) => Math.round(Math.sin(Math.PI * clamp01(t)) * height);

// Ida y vuelta (embestida): 0 → 1 → 0
export const lunge = (t) => {
  const k = clamp01(t);
  return k < 0.5 ? easeOutCubic(k * 2) : 1 - easeOutCubic((k - 0.5) * 2);
};

// Desplazamiento horizontal de la sacudida: alterna ±amplitud y se apaga, en píxeles enteros
export const shake = (t, amplitude = SACUDIDA) => {
  const k = clamp01(t);
  if (k >= 1) return 0;
  const sign = Math.floor(k * 6) % 2 === 0 ? 1 : -1;
  return Math.round(sign * amplitude * (1 - k));
};

// Parpadeo: visible o no, alternando cada sexto de la animación
export const blink = (t) => Math.floor(clamp01(t) * 6) % 2 === 0;
