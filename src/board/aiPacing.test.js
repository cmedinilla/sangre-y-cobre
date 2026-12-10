import { describe, expect, it } from 'vitest';
import { GOLPE, MUERTE, PASO_RUTA, REACCION } from '../render/animations';
import {
  DURACION_ANUNCIO, MARGEN_TRAS_ANIMACION, PAUSA_ENTRE_ACCIONES, PAUSA_INICIO_TURNO, aiDelay, announceDuration,
} from './aiPacing';

const move = (steps) => ({ id: 1, type: 'move', unitId: 'a', path: Array.from({ length: steps + 1 }, (_, i) => i) });
const kill = { id: 2, type: 'attack', unitId: 'a', targetId: 'b', damage: 9, killed: true };
const wait = { id: 3, type: 'wait', unitId: 'a' };

describe('ritmo del turno de la IA', () => {
  it('pausa visible antes de la primera acción del turno', () => {
    expect(aiDelay({ lastAction: wait, turnStarted: false })).toBe(PAUSA_INICIO_TURNO);
  });

  it('tras una acción espera al menos su animación, con la pausa mínima', () => {
    expect(aiDelay({ lastAction: move(1), turnStarted: true })).toBe(PAUSA_ENTRE_ACCIONES);
    expect(aiDelay({ lastAction: kill, turnStarted: true })).toBe(GOLPE + REACCION + MUERTE + MARGEN_TRAS_ANIMACION);
    expect(aiDelay({ lastAction: move(3), turnStarted: true })).toBe(Math.max(PAUSA_ENTRE_ACCIONES, 3 * PASO_RUTA + MARGEN_TRAS_ANIMACION));
  });

  it('a velocidad ×1 ninguna pausa pasa de un segundo', () => {
    for (const lastAction of [move(3), kill, wait]) {
      expect(aiDelay({ lastAction, turnStarted: true })).toBeLessThanOrEqual(1000);
    }
    expect(PAUSA_INICIO_TURNO).toBeLessThanOrEqual(1000);
    expect(DURACION_ANUNCIO).toBeLessThanOrEqual(1000);
  });

  it('tras una espera no hay pausa añadida', () => {
    expect(aiDelay({ lastAction: wait, turnStarted: true })).toBe(0);
    expect(aiDelay({ lastAction: wait, turnStarted: true, speed: 2 })).toBe(0);
  });

  it('ataque letal a doble velocidad: la pausa sigue a la animación, que dura la mitad', () => {
    expect(aiDelay({ lastAction: kill, turnStarted: true, speed: 2 })).toBe((GOLPE + REACCION + MUERTE + MARGEN_TRAS_ANIMACION) / 2);
  });

  it('la velocidad divide la pausa inicial y el anuncio', () => {
    expect(aiDelay({ lastAction: null, turnStarted: false, speed: 4 })).toBe(PAUSA_INICIO_TURNO / 4);
    expect(announceDuration()).toBe(DURACION_ANUNCIO);
    expect(announceDuration(2)).toBe(DURACION_ANUNCIO / 2);
  });

  it('durante un salto no hay pausas', () => {
    expect(aiDelay({ lastAction: kill, turnStarted: true, skipping: true })).toBe(0);
    expect(aiDelay({ lastAction: null, turnStarted: false, skipping: true })).toBe(0);
  });
});
