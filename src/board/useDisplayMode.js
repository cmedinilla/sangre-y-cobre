// src/board/useDisplayMode.js
// Condiciones del dispositivo que cambian la presentación (spec juego-en-movil), leídas con matchMedia:
//   coarse:  el puntero principal es el dedo (textos táctiles; aviso para girar)
//   compact: ventana baja, p. ej. un teléfono en horizontal (Board.css aplica el diseño compacto)
//   rotate:  dedo, vertical y pantalla estrecha: se pide girar el teléfono
// Cómo se interpreta cada toque NO sale de aquí: lo decide el pointerType de cada evento (PixiCanvas.js).
// Las consultas de compact y rotate también están en Board.css, para que el primer render ya salga bien.
import { useSyncExternalStore } from 'react';

export const DISPLAY_QUERIES = {
  coarse: '(pointer: coarse)',
  compact: '(max-height: 500px)',
  rotate: '(pointer: coarse) and (orientation: portrait) and (max-width: 599px)',
};

const NONE = Object.freeze({ coarse: false, compact: false, rotate: false });

// Sin matchMedia (pruebas, navegadores raros) todo es falso: el diseño y la interacción de siempre
export const readDisplayMode = (matchMedia = globalThis.matchMedia) => {
  if (typeof matchMedia !== 'function') return NONE;
  return Object.fromEntries(Object.entries(DISPLAY_QUERIES).map(([key, query]) => [key, matchMedia(query).matches]));
};

// Avisa con `onChange` cuando cambia cualquiera de las consultas (giro, cambio de tamaño). Devuelve la baja
export const watchDisplayMode = (onChange, matchMedia = globalThis.matchMedia) => {
  if (typeof matchMedia !== 'function') return () => {};
  const lists = Object.values(DISPLAY_QUERIES).map(query => matchMedia(query));
  lists.forEach(list => list.addEventListener('change', onChange));
  return () => lists.forEach(list => list.removeEventListener('change', onChange));
};

// useSyncExternalStore necesita la misma referencia mientras nada cambie
let cached = NONE;
const snapshot = () => {
  const next = readDisplayMode();
  if (next.coarse !== cached.coarse || next.compact !== cached.compact || next.rotate !== cached.rotate) cached = next;
  return cached;
};

export const useDisplayMode = () => useSyncExternalStore(watchDisplayMode, snapshot, () => NONE);
