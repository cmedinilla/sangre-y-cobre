// src/board/battleSummary.js
// Titular y resumen de la pantalla de final. Puro: no conoce React ni el mapa (las unidades iniciales llegan
// como argumento, en el formato de CHAPULTEPEC_MAP.units: [id, tipo, jugador, x, y]).
import { ENDING } from '../content/historia';

const RIVAL = { '0': '1', '1': '0' };

// Desde el punto de vista del humano: con IA, victoria si ganó el bando rival de la IA; en dos jugadores,
// siempre «Victoria de <bando>»
export const endingHeadline = (gameover, aiPlayer, playerNames) => {
  if (aiPlayer === null) return { kind: 'victoria', text: `${ENDING.victoryOf} ${playerNames[gameover.winner]}` };
  return gameover.winner === RIVAL[aiPlayer]
    ? { kind: 'victoria', text: ENDING.victory }
    : { kind: 'derrota', text: ENDING.defeat };
};

// Rondas jugadas, bajas por bando (iniciales − vivas; G.units borra las muertas) y escalas colocadas
export const battleSummary = (G, round, initialUnits) => {
  const losses = { '0': 0, '1': 0 };
  for (const [, , player] of initialUnits) losses[player] += 1;
  for (const unit of Object.values(G.units)) losses[unit.player] -= 1;
  return { rounds: round, losses, ladders: Object.keys(G.ladders ?? {}).length };
};
