// src/board/aiPacing.js
// Ritmo del turno de la IA (spec modo-de-juego): cuánto espera Board.jsx antes de decidir el siguiente move
// y cuánto dura cada anuncio. Puro. Los tiempos son a velocidad ×1 (ninguno pasa de un segundo) y la
// velocidad del juego los divide; durante un salto del turno no hay pausas.
import { actionDuration } from '../render/animations';

// Pausa antes de la primera acción del turno, tiempo que se ve el anuncio y pausa mínima tras una acción
export const PAUSA_INICIO_TURNO = 700;
export const DURACION_ANUNCIO = 650;
export const PAUSA_ENTRE_ACCIONES = 450;
// Margen tras la animación de la acción anterior antes de anunciar la siguiente (Esperar a las animaciones)
export const MARGEN_TRAS_ANIMACION = 120;

// Pausa antes de decidir (y anunciar o aplicar) el siguiente move de la IA.
// Una espera no se anima ni se anuncia: tras ella no hay pausa añadida
export const aiDelay = ({ lastAction, turnStarted, speed = 1, skipping = false }) => {
  if (skipping) return 0;
  if (!turnStarted) return PAUSA_INICIO_TURNO / speed;
  if (lastAction?.type === 'wait') return 0;
  return Math.max(PAUSA_ENTRE_ACCIONES, actionDuration(lastAction) + MARGEN_TRAS_ANIMACION) / speed;
};

export const announceDuration = (speed = 1) => DURACION_ANUNCIO / speed;
