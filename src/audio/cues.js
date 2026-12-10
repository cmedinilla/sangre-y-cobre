// src/audio/cues.js
// Qué efectos suenan para una acción de G.lastAction y cuándo (ms desde que empieza su animación).
// Puro: usa las mismas constantes que las animaciones para que el sonido caiga con la imagen.
import { CONTACTO, GOLPE, PASO_RUTA, REACCION, scaled } from '../render/animations';

// Arma del atacante, igual que el renderizador: alcance 1 embiste; si no, dispara (la artillería, cañón)
export const weaponSound = (attacker) => {
  if (!attacker) return 'mosquete';
  if (attacker.heavy) return 'canon';
  return attacker.range === 1 ? 'golpe' : 'mosquete';
};

// [{ sound, at }] en orden de tiempo, a la velocidad del juego (`speed`, como las animaciones).
// `G` es el estado ya con la acción aplicada (el atacante sigue en él)
export const soundCuesFor = (action, G, speed = 1) => {
  if (!action) return [];
  if (action.type === 'move') {
    // Un paso al llegar a cada casilla de la ruta (el paso i termina en i * PASO_RUTA)
    return (action.path ?? []).slice(1).map((_, i) => ({ sound: 'paso', at: scaled((i + 1) * PASO_RUTA, speed) }));
  }
  if (action.type === 'attack') {
    const weapon = weaponSound(G?.units?.[action.unitId]);
    const cues = [
      { sound: weapon, at: weapon === 'golpe' ? scaled(CONTACTO, speed) : 0 },
      { sound: 'impacto', at: scaled(GOLPE, speed) },
    ];
    if (action.killed) cues.push({ sound: 'caida', at: scaled(GOLPE + REACCION, speed) });
    return cues;
  }
  return [];
};
