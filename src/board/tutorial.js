// src/board/tutorial.js
// Lógica pura del tutorial: Board.jsx registra los eventos de lo que hace cada bando humano y
// `currentTip` da el primer consejo pendiente. Un consejo está hecho si su evento ya se registró,
// así que una acción hecha antes de ver el consejo también cuenta.
import { TUTORIAL_LAST_ROUND, TUTORIAL_TIPS } from '../content/tutorial';

// Eventos: 'seleccionar', 'mover', 'actuar', 'finTurno', 'pronosticoTrasMover', 'seleccionarArtilleria'
// y 'entendido:<id>' para los consejos informativos
export const acknowledgeEvent = (tipId) => `entendido:${tipId}`;

export const initialTutorial = () => ({ '0': [], '1': [] });

export const recordEvent = (state, player, event) =>
  state[player]?.includes(event) ? state : { ...state, [player]: [...(state[player] ?? []), event] };

const isDone = (tip, events) =>
  (tip.completesOn !== null && events.includes(tip.completesOn))
  || (tip.acknowledge === true && events.includes(acknowledgeEvent(tip.id)));

// { tip, index, total } del primer consejo pendiente del bando, o null si no queda ninguno o ya pasó la ronda 3
export const currentTip = (state, { player, round, tips = TUTORIAL_TIPS }) => {
  if (round > TUTORIAL_LAST_ROUND) return null;
  const sideTips = tips.filter(tip => tip.sides.includes(player));
  const events = state[player] ?? [];
  const index = sideTips.findIndex(tip => !isDone(tip, events));
  return index === -1 ? null : { tip: sideTips[index], index, total: sideTips.length };
};
