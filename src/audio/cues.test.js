import { describe, expect, it } from 'vitest';
import { CONTACTO, GOLPE, PASO_RUTA, REACCION } from '../render/animations';
import { soundCuesFor } from './cues';

const G = {
  units: {
    art: { id: 'art', heavy: true, range: 4 },
    tir: { id: 'tir', heavy: false, range: 3 },
    inf: { id: 'inf', heavy: false, range: 1 },
  },
};
const attack = (unitId, killed = false) => ({ id: 1, type: 'attack', unitId, targetId: 'x', damage: 3, killed });

describe('sonidos de cada acción', () => {
  it('un paso al llegar a cada casilla de la ruta', () => {
    expect(soundCuesFor({ id: 1, type: 'move', unitId: 'inf', path: [0, 1, 2, 3] }, G)).toEqual([
      { sound: 'paso', at: PASO_RUTA }, { sound: 'paso', at: 2 * PASO_RUTA }, { sound: 'paso', at: 3 * PASO_RUTA },
    ]);
  });

  it('la artillería suena a cañón; el disparo en 0 y el impacto al llegar el golpe', () => {
    expect(soundCuesFor(attack('art'), G)).toEqual([{ sound: 'canon', at: 0 }, { sound: 'impacto', at: GOLPE }]);
  });

  it('alcance mayor que 1 dispara mosquete; alcance 1 golpea en el contacto de la embestida', () => {
    expect(soundCuesFor(attack('tir'), G)[0]).toEqual({ sound: 'mosquete', at: 0 });
    expect(soundCuesFor(attack('inf'), G)[0]).toEqual({ sound: 'golpe', at: CONTACTO });
  });

  it('la caída suena tras la reacción, solo si el objetivo muere', () => {
    expect(soundCuesFor(attack('inf', true), G).at(-1)).toEqual({ sound: 'caida', at: GOLPE + REACCION });
    expect(soundCuesFor(attack('inf', false), G).some(c => c.sound === 'caida')).toBe(false);
  });

  it('esperar, sin acción o sin atacante conocido', () => {
    expect(soundCuesFor({ id: 1, type: 'wait', unitId: 'inf' }, G)).toEqual([]);
    expect(soundCuesFor(null, G)).toEqual([]);
    expect(soundCuesFor(attack('desconocido'), G)[0].sound).toBe('mosquete');
  });
});

describe('sonidos a otra velocidad', () => {
  const move = { id: 1, type: 'move', unitId: 'inf', path: [0, 1, 2, 3] };

  it('a ×1 los instantes no cambian', () => {
    expect(soundCuesFor(move, G, 1)).toEqual(soundCuesFor(move, G));
    expect(soundCuesFor(attack('inf', true), G, 1)).toEqual(soundCuesFor(attack('inf', true), G));
  });

  it('a ×2 los pasos suenan a la mitad del intervalo, cada uno al llegar a su casilla', () => {
    expect(soundCuesFor(move, G, 2).map(cue => cue.at)).toEqual([PASO_RUTA / 2, PASO_RUTA, 3 * PASO_RUTA / 2]);
  });

  it('a ×4 el golpe, el impacto y la caída se adelantan igual', () => {
    expect(soundCuesFor(attack('inf', true), G, 4)).toEqual([
      { sound: 'golpe', at: CONTACTO / 4 }, { sound: 'impacto', at: GOLPE / 4 }, { sound: 'caida', at: (GOLPE + REACCION) / 4 },
    ]);
  });
});
