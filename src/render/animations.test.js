import { describe, expect, it } from 'vitest';
import {
  GOLPE, MUERTE, PASO_RUTA, REACCION, actionDuration, scaled, blink, easeOutCubic, hop, lunge, shake,
} from './animations';

describe('duración de las acciones', () => {
  it('sin acción, o al esperar, no hay animación', () => {
    expect(actionDuration(null)).toBe(0);
    expect(actionDuration({ id: 1, type: 'wait', unitId: 'a' })).toBe(0);
  });

  it('el movimiento dura un paso por casilla recorrida', () => {
    expect(actionDuration({ id: 1, type: 'move', unitId: 'a', path: [0, 1, 2, 3] })).toBe(3 * PASO_RUTA);
  });

  it('el ataque suma golpe y reacción, y la muerte si elimina, sin pasar de 850 ms', () => {
    const hit = { id: 1, type: 'attack', unitId: 'a', targetId: 'b', damage: 4, killed: false };
    expect(actionDuration(hit)).toBe(GOLPE + REACCION);
    expect(actionDuration({ ...hit, killed: true })).toBe(GOLPE + REACCION + MUERTE);
    expect(actionDuration({ ...hit, killed: true })).toBeLessThanOrEqual(850);
  });

  it('la ruta más larga posible (3 pasos) cabe en la pausa de la IA', () => {
    expect(actionDuration({ id: 1, type: 'move', unitId: 'a', path: [0, 1, 2, 3] }) + 120).toBeLessThanOrEqual(1000);
  });
});

describe('velocidad', () => {
  const move = { id: 1, type: 'move', unitId: 'a', path: [0, 1, 2, 3] };
  const kill = { id: 2, type: 'attack', unitId: 'a', targetId: 'b', damage: 9, killed: true };

  it('a ×1 las duraciones no cambian', () => {
    expect(scaled(PASO_RUTA)).toBe(PASO_RUTA);
    expect(scaled(PASO_RUTA, 1)).toBe(PASO_RUTA);
    expect(actionDuration(move, 1)).toBe(actionDuration(move));
  });

  it('a ×2 y ×4 se dividen', () => {
    expect(scaled(MUERTE, 2)).toBe(MUERTE / 2);
    expect(actionDuration(move, 2)).toBe(3 * PASO_RUTA / 2);
    expect(actionDuration(kill, 4)).toBe((GOLPE + REACCION + MUERTE) / 4);
    expect(actionDuration({ id: 3, type: 'wait', unitId: 'a' }, 4)).toBe(0);
  });
});

describe('curvas', () => {
  it('empiezan y terminan en reposo', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(hop(0)).toBe(0);
    expect(hop(1)).toBe(0);
    expect(lunge(0)).toBe(0);
    expect(lunge(1)).toBe(0);
    expect(lunge(0.5)).toBe(1);
    expect(shake(1)).toBe(0);
  });

  it('el salto y la sacudida usan píxeles enteros', () => {
    for (let t = 0; t <= 1; t += 0.05) {
      expect(Number.isInteger(hop(t))).toBe(true);
      expect(Number.isInteger(shake(t))).toBe(true);
    }
    expect(hop(0.5)).toBe(3);
  });

  it('el parpadeo alterna', () => {
    expect(blink(0)).toBe(true);
    expect(blink(0.2)).toBe(false);
  });
});
