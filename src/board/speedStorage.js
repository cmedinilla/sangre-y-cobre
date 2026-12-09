// src/board/speedStorage.js
// Velocidad del juego (×1, ×2, ×4) entre visitas. Sin valor guardado, con un valor desconocido o si el
// almacenamiento no existe o falla, la velocidad es ×1 y el juego funciona igual sin recordar la elección.
export const VELOCIDAD_KEY = 'sangre-y-bronce:velocidad';
export const SPEEDS = [1, 2, 4];

export const loadSpeed = () => {
  try {
    const speed = Number(globalThis.localStorage?.getItem(VELOCIDAD_KEY));
    return SPEEDS.includes(speed) ? speed : 1;
  } catch {
    return 1;
  }
};

export const saveSpeed = (speed) => {
  if (!SPEEDS.includes(speed)) return;
  try {
    globalThis.localStorage?.setItem(VELOCIDAD_KEY, String(speed));
  } catch {
    // Sin almacenamiento: la velocidad dura solo esta visita
  }
};
