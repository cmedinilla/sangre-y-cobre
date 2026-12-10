import { afterEach, describe, expect, it, vi } from 'vitest';
import { Client } from 'boardgame.io/client';
import { ChapultepecGame, PLAYER_NAMES } from '../game/ChapultepecGame';
import { CHAPULTEPEC_MAP } from '../game/maps/chapultepec';
import {
  PARTIDA_KEY, SAVE_VERSION, clearSave, loadSave, parseSave, savedGameDetail, serializeSave, syncAction, writeSave,
} from './saveStorage';

const fakeStorage = (data = new Map()) => ({
  getItem: k => data.get(k) ?? null,
  setItem: (k, v) => data.set(k, v),
  removeItem: k => data.delete(k),
});

const newClient = () => {
  const client = Client({ game: ChapultepecGame, numPlayers: 2 });
  client.start();
  return client;
};

// Todas las unidades del bando en turno esperan: el turno pasa al otro bando
const playTurn = (client) => {
  const { G, ctx } = client.getState();
  Object.values(G.units).filter(unit => unit.player === ctx.currentPlayer).forEach(unit => client.moves.wait(unit.id));
};

// Cliente en el turno 2 con una unidad que ya actuó
const midGame = () => {
  const client = newClient();
  playTurn(client);
  const { G, ctx } = client.getState();
  const unit = Object.values(G.units).find(u => u.player === ctx.currentPlayer);
  client.moves.wait(unit.id);
  return { client, actedId: unit.id };
};

const roundTrip = (state, mode) => parseSave(serializeSave(state, mode), CHAPULTEPEC_MAP);

describe('formato de la partida guardada', () => {
  it('ida y vuelta conserva el estado y el modo', () => {
    const { client } = midGame();
    const state = client.getState();
    for (const ai of ['0', '1', null]) {
      const saved = roundTrip(state, { ai });
      expect(saved.mode).toEqual({ ai });
      expect(saved.state.G).toEqual(JSON.parse(JSON.stringify(state.G)));
      expect(saved.state.ctx).toEqual(JSON.parse(JSON.stringify(state.ctx)));
      expect(saved.state.plugins).toEqual(JSON.parse(JSON.stringify(state.plugins)));
      expect(saved.state._stateID).toBe(state._stateID);
      expect(saved.round).toBe(1);
    }
  });

  it('no guarda la parte derivada del estado del cliente', () => {
    const { client } = midGame();
    const data = JSON.parse(serializeSave(client.getState(), { ai: '1' }));
    expect(Object.keys(data.state).sort()).toEqual(['G', '_stateID', 'ctx', 'plugins']);
    expect(data.version).toBe(SAVE_VERSION);
  });

  it('la ronda sale del turno', () => {
    const client = newClient();
    playTurn(client);
    playTurn(client);
    expect(roundTrip(client.getState(), { ai: '0' }).round).toBe(2);
  });

  it('rechaza lo que no es una partida guardada válida', () => {
    const state = newClient().getState();
    const valid = JSON.parse(serializeSave(state, { ai: '1' }));
    const variant = (change) => {
      const data = structuredClone(valid);
      change(data);
      return JSON.stringify(data);
    };
    expect(parseSave(JSON.stringify(valid))).not.toBeNull();
    expect(parseSave('{no es json')).toBeNull();
    expect(parseSave('null')).toBeNull();
    expect(parseSave(variant(d => { d.version = SAVE_VERSION - 1; }))).toBeNull();
    expect(parseSave(variant(d => { d.map.width = 10; }))).toBeNull();
    expect(parseSave(variant(d => { d.state.G.cells.pop(); }))).toBeNull();
    expect(parseSave(variant(d => { d.state.ctx.gameover = { winner: '0' }; }))).toBeNull();
    expect(parseSave(variant(d => { d.mode.ai = '2'; }))).toBeNull();
    expect(parseSave(variant(d => { delete d.mode.ai; }))).toBeNull();
    expect(parseSave(variant(d => { delete d.state.G.units; }))).toBeNull();
    expect(parseSave(variant(d => { d.state.ctx.turn = 0; }))).toBeNull();
    expect(parseSave(variant(d => { delete d.state; }))).toBeNull();
  });

  it('detalle de «Continuar» con la ronda y el modo', () => {
    expect(savedGameDetail({ round: 5, mode: { ai: '1' } }, PLAYER_NAMES)).toBe('Ronda 5 · México contra la IA');
    expect(savedGameDetail({ round: 3, mode: { ai: '0' } }, PLAYER_NAMES)).toBe('Ronda 3 · EEUU contra la IA');
    expect(savedGameDetail({ round: 5, mode: { ai: null } }, PLAYER_NAMES)).toBe('Ronda 5 · dos jugadores');
  });
});

describe('partida guardada en localStorage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('se guarda, se lee y se borra', () => {
    const data = new Map();
    vi.stubGlobal('localStorage', fakeStorage(data));
    expect(loadSave()).toBeNull();
    const { client } = midGame();
    expect(writeSave(client.getState(), { ai: '0' })).toBe(true);
    expect(data.has(PARTIDA_KEY)).toBe(true);
    expect(loadSave().mode).toEqual({ ai: '0' });
    clearSave();
    expect(data.has(PARTIDA_KEY)).toBe(false);
    expect(loadSave()).toBeNull();
  });

  it('un guardado inválido se ignora y se borra', () => {
    const data = new Map([[PARTIDA_KEY, '{"version":0}']]);
    vi.stubGlobal('localStorage', fakeStorage(data));
    expect(loadSave()).toBeNull();
    expect(data.has(PARTIDA_KEY)).toBe(false);
  });

  it('sin almacenamiento o si lanza, no guarda ni falla', () => {
    const state = newClient().getState();
    vi.stubGlobal('localStorage', undefined);
    expect(writeSave(state, { ai: '1' })).toBe(false);
    expect(loadSave()).toBeNull();
    expect(() => clearSave()).not.toThrow();

    const failing = () => { throw new Error('bloqueado'); };
    vi.stubGlobal('localStorage', { getItem: failing, setItem: failing, removeItem: failing });
    expect(writeSave(state, { ai: '1' })).toBe(false);
    expect(loadSave()).toBeNull();
    expect(() => clearSave()).not.toThrow();
  });
});

// Depende de la acción interna SYNC de boardgame.io (versión fijada en package.json): si una actualización
// la cambia, esta prueba falla antes que la partida
describe('restaurar en el cliente de boardgame.io', () => {
  const restored = () => {
    const { client, actedId } = midGame();
    const saved = roundTrip(client.getState(), { ai: '1' });
    const other = newClient();
    other.store.dispatch(syncAction(saved, other.initialState));
    return { original: client.getState(), other, actedId };
  };

  it('restaura turno, bando y unidades, sin la última acción', () => {
    const { original, other, actedId } = restored();
    const state = other.getState();
    expect(state.ctx.turn).toBe(2);
    expect(state.ctx.currentPlayer).toBe(original.ctx.currentPlayer);
    expect(state.G.units[actedId].hasActed).toBe(true);
    expect(state.G.lastAction).toBeNull();
    expect({ ...state.G, lastAction: original.G.lastAction }).toEqual(original.G);
  });

  it('la partida sigue tras restaurar y reset() vuelve a la ronda 1', () => {
    const { other } = restored();
    const { G, ctx } = other.getState();
    const unit = Object.values(G.units).find(u => u.player === ctx.currentPlayer && !u.hasActed);
    other.moves.wait(unit.id);
    expect(other.getState().G.units[unit.id].hasActed).toBe(true);
    expect(other.getState().G.lastAction).toMatchObject({ id: 1, type: 'wait', unitId: unit.id });

    other.reset();
    expect(other.getState().ctx.turn).toBe(1);
    expect(other.getState().G.log).toHaveLength(1);
  });
});
