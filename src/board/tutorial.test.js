import { afterEach, describe, expect, it, vi } from 'vitest';
import { TUTORIAL_TIPS } from '../content/tutorial';
import { acknowledgeEvent, currentTip, initialTutorial, recordEvent } from './tutorial';
import { TUTORIAL_KEY, loadTutorialEnabled, saveTutorialEnabled } from './tutorialStorage';

const tipId = (state, player, round = 1) => currentTip(state, { player, round })?.tip.id ?? null;
const record = (state, player, ...events) => events.reduce((s, event) => recordEvent(s, player, event), state);

describe('consejos del tutorial', () => {
  it('empieza por seleccionar una unidad, en ambos bandos', () => {
    expect(tipId(initialTutorial(), '1')).toBe('seleccionar');
    expect(tipId(initialTutorial(), '0')).toBe('seleccionar');
    expect(currentTip(initialTutorial(), { player: '1', round: 1 })).toMatchObject({ index: 0, total: 7 });
  });

  it('avanza cuando el jugador hace lo que pide el consejo', () => {
    let state = record(initialTutorial(), '1', 'seleccionar');
    expect(tipId(state, '1')).toBe('mover');
    state = record(state, '1', 'mover');
    expect(tipId(state, '1')).toBe('actuar');
  });

  it('salta un consejo cuya acción ya se hizo antes de verlo', () => {
    const state = record(initialTutorial(), '1', 'actuar', 'seleccionar', 'mover');
    expect(tipId(state, '1')).toBe('finTurno');
  });

  it('los informativos se completan con «Entendido»', () => {
    let state = record(initialTutorial(), '1', 'seleccionar', 'mover', 'actuar', 'finTurno');
    expect(tipId(state, '1')).toBe('escalas');
    state = recordEvent(state, '1', acknowledgeEvent('escalas'));
    expect(tipId(state, '1')).toBe('pronostico');
  });

  it('el consejo del pronóstico se completa al verlo o con «Entendido»', () => {
    const basics = record(initialTutorial(), '1', 'seleccionar', 'mover', 'actuar', 'finTurno', acknowledgeEvent('escalas'));
    expect(tipId(basics, '1')).toBe('pronostico');
    expect(tipId(recordEvent(basics, '1', 'pronosticoTrasMover'), '1')).toBe('objetivoEeuu');
    expect(tipId(recordEvent(basics, '1', acknowledgeEvent('pronostico')), '1')).toBe('objetivoEeuu');
  });

  it('un consejo de acción no se completa con «Entendido»', () => {
    expect(tipId(recordEvent(initialTutorial(), '1', acknowledgeEvent('seleccionar')), '1')).toBe('seleccionar');
  });

  it('cada bando tiene sus consejos tras los básicos, en orden', () => {
    const basics = ['seleccionar', 'mover', 'actuar', 'finTurno'];
    const order = (player) => {
      let state = initialTutorial();
      const seen = [];
      for (let id = tipId(state, player); id; id = tipId(state, player)) {
        seen.push(id);
        const tip = TUTORIAL_TIPS.find(t => t.id === id);
        state = recordEvent(state, player, tip.completesOn ?? acknowledgeEvent(id));
      }
      return seen;
    };
    expect(order('1')).toEqual([...basics, 'escalas', 'pronostico', 'objetivoEeuu']);
    expect(order('0')).toEqual([...basics, 'cobertura', 'artilleria', 'objetivoMexico']);
  });

  it('el progreso de un bando no afecta al otro', () => {
    const state = record(initialTutorial(), '1', 'seleccionar', 'mover', 'actuar', 'finTurno');
    expect(tipId(state, '1')).toBe('escalas');
    expect(tipId(state, '0')).toBe('seleccionar');
  });

  it('no muestra nada desde la ronda 4 ni cuando no quedan consejos', () => {
    expect(tipId(initialTutorial(), '1', 3)).toBe('seleccionar');
    expect(tipId(initialTutorial(), '1', 4)).toBeNull();
    const all = TUTORIAL_TIPS.filter(t => t.sides.includes('0'))
      .reduce((s, t) => recordEvent(s, '0', t.completesOn ?? acknowledgeEvent(t.id)), initialTutorial());
    expect(tipId(all, '0')).toBeNull();
  });

  it('registrar un evento repetido no cambia el estado', () => {
    const state = recordEvent(initialTutorial(), '0', 'mover');
    expect(recordEvent(state, '0', 'mover')).toBe(state);
  });
});

describe('preferencia del tutorial', () => {
  afterEach(() => vi.unstubAllGlobals());

  const fakeStorage = () => {
    const data = new Map();
    return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), data };
  };

  it('sin valor guardado está activo, y recuerda la elección', () => {
    const storage = fakeStorage();
    vi.stubGlobal('localStorage', storage);
    expect(loadTutorialEnabled()).toBe(true);
    saveTutorialEnabled(false);
    expect(storage.data.get(TUTORIAL_KEY)).toBe('off');
    expect(loadTutorialEnabled()).toBe(false);
    saveTutorialEnabled(true);
    expect(loadTutorialEnabled()).toBe(true);
  });

  it('sin almacenamiento o si falla, sigue activo y no lanza', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(loadTutorialEnabled()).toBe(true);
    expect(() => saveTutorialEnabled(false)).not.toThrow();
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('lleno'); } });
    expect(loadTutorialEnabled()).toBe(true);
    expect(() => saveTutorialEnabled(false)).not.toThrow();
  });
});
