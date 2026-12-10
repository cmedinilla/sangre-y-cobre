// src/board/saveStorage.js
// Partida guardada entre visitas (ver el spec guardado-de-partida): una sola, con el estado completo del cliente
// de boardgame.io (G, ctx, plugins, _stateID) y el modo de juego. Un guardado ilegible, de otra versión del
// formato, de otro mapa o de una partida terminada no sirve y se borra. Si el almacenamiento no existe o
// falla, nada se guarda y el juego funciona igual.
//
// Sube SAVE_VERSION cuando cambie la forma de G o el mapa: los guardados anteriores se descartarán.
import { currentRound } from '../game/rules';
import { CHAPULTEPEC_MAP } from '../game/maps/chapultepec';

export const PARTIDA_KEY = 'sangre-y-bronce:partida';
export const SAVE_VERSION = 1;

// Bando de la IA: México, EEUU o ninguno (dos jugadores)
const AI_SIDES = ['0', '1', null];
const RIVAL = { '0': '1', '1': '0' };

export const serializeSave = ({ G, ctx, plugins, _stateID }, mode) => JSON.stringify({
  version: SAVE_VERSION,
  map: { width: G.map.width, height: G.map.height },
  mode: { ai: mode.ai },
  state: { G, ctx, plugins, _stateID },
});

// { state, mode, round } o null si el texto no es una partida guardada válida para este mapa
export const parseSave = (text, map = CHAPULTEPEC_MAP) => {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object' || data.version !== SAVE_VERSION) return null;
  if (data.map?.width !== map.width || data.map?.height !== map.height) return null;

  const { mode, state } = data;
  if (!mode || !AI_SIDES.includes(mode.ai)) return null;
  const { G, ctx } = state ?? {};
  if (!G || typeof G.units !== 'object' || G.units === null) return null;
  if (!Array.isArray(G.cells) || G.cells.length !== map.width * map.height) return null;
  if (G.map?.width !== map.width || G.map?.height !== map.height) return null;
  if (!ctx || !Number.isInteger(ctx.turn) || ctx.turn < 1 || ctx.gameover !== undefined) return null;

  return summarizeSave(state, mode);
};

// Lo que recuerda el título de una partida guardada: { state, mode, round }
export const summarizeSave = (state, mode) => ({
  state,
  mode: { ai: mode.ai },
  round: Math.min(currentRound(state.ctx), state.G.scenario?.maxRounds ?? Infinity),
});

// Acción SYNC de boardgame.io (interna, la misma que usa su panel de depuración) que sustituye el estado del
// cliente por el guardado. Se pasa el initialState actual para que reset() siga volviendo a la ronda 1.
// Sin lastAction, el tablero y el audio tratan la partida restaurada como un reinicio: nada se anima ni suena
export const syncAction = (saved, initialState) => ({
  type: 'SYNC',
  state: {
    ...saved.state,
    G: { ...saved.state.G, lastAction: null },
    _undo: [],
    _redo: [],
    deltalog: [],
  },
  initialState,
});

// Detalle de «Continuar» en el título: «Ronda 5 · México contra la IA» o «Ronda 5 · dos jugadores»
export const savedGameDetail = ({ round, mode }, names) => {
  const who = mode.ai === null ? 'dos jugadores' : `${names[RIVAL[mode.ai]]} contra la IA`;
  return `Ronda ${round} · ${who}`;
};

const storage = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

export const loadSave = (map = CHAPULTEPEC_MAP) => {
  try {
    const text = storage()?.getItem(PARTIDA_KEY);
    if (text === null || text === undefined) return null;
    const saved = parseSave(text, map);
    if (!saved) clearSave();
    return saved;
  } catch {
    return null;
  }
};

// true si quedó guardada
export const writeSave = (state, mode) => {
  try {
    const store = storage();
    if (!store) return false;
    store.setItem(PARTIDA_KEY, serializeSave(state, mode));
    return true;
  } catch {
    // Sin almacenamiento (o lleno): la partida no se guarda
    return false;
  }
};

export const clearSave = () => {
  try {
    storage()?.removeItem(PARTIDA_KEY);
  } catch {
    // Sin almacenamiento: no hay nada que borrar
  }
};
