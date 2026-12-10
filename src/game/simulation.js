// src/game/simulation.js
// Herramienta de balance: juega partidas completas sin interfaz y mide qué pasó.
// Usa el motor real de boardgame.io (turnos, moves y victoria) y la IA de ai.js, así que
// mide el juego tal cual es. No la usa la app; la llama scripts/simulate.mjs (`npm run sim`).

import { Client } from 'boardgame.io/client';
import { ChapultepecGame } from './ChapultepecGame';
import { nextAIMove } from './ai';
import { toCoord } from './grid';
import { createUnit } from './units';
import { ATTACKER, DEFENDER, canAttack, computeDamage, currentRound, reachableCells, unitsOf, withUnitAt } from './rules';

const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

// Políticas de juego: (G, jugador) -> { move, args }
export const POLICIES = {
  // La IA del juego
  ia: (G, player) => nextAIMove(G, player),
  // Todas las unidades esperan sin moverse: mide qué pasa si un bando no hace nada
  pasivo: (G, player) => {
    const unit = unitsOf(G, player).filter(u => !u.hasActed).sort(byId)[0];
    return unit && { move: 'wait', args: [unit.id] };
  },
};

const emptyStats = (type, player) => ({ type, player, units: 0, attacks: 0, damage: 0, kills: 0, losses: 0 });

// Juega una partida completa. `policies` asigna una política a cada bando ('0' México, '1' EEUU).
// `game` permite probar otro mapa o reglas; `seed` queda para cuando el combate use azar.
// Devuelve { winner, reason, rounds, firstAttackRound, ladders, byType }.
export const simulateMatch = ({
  policies = { [DEFENDER]: 'ia', [ATTACKER]: 'ia' },
  game = ChapultepecGame,
  seed,
  maxMoves = 10000,
} = {}) => {
  const client = Client({ game: seed === undefined ? game : { ...game, seed }, numPlayers: 2 });
  client.start();

  const byType = {};
  const statsOf = unit => {
    const key = `${unit.player}:${unit.type}`;
    byType[key] ??= emptyStats(unit.type, unit.player);
    return byType[key];
  };
  Object.values(client.getState().G.units).forEach(unit => { statsOf(unit).units += 1; });

  let firstAttackRound = null;
  for (let moves = 0; ; moves++) {
    const { G, ctx, _stateID } = client.getState();
    if (ctx.gameover) {
      client.stop();
      return {
        winner: ctx.gameover.winner,
        reason: ctx.gameover.reason,
        rounds: Math.min(currentRound(ctx), G.scenario.maxRounds),
        firstAttackRound,
        ladders: Object.keys(G.ladders).length,
        byType: Object.values(byType),
      };
    }
    if (moves >= maxMoves) throw new Error(`La partida no terminó en ${maxMoves} moves`);

    const player = ctx.currentPlayer;
    const next = POLICIES[policies[player]](G, player);
    if (!next) throw new Error(`La política "${policies[player]}" no propuso move para el jugador ${player}`);
    client.moves[next.move](...next.args);

    const after = client.getState();
    if (after._stateID === _stateID) throw new Error(`Move rechazado: ${next.move}(${next.args.join(', ')})`);
    const action = after.G.lastAction;
    if (next.move === 'attack') {
      const attacker = after.G.units[action.unitId];
      const target = G.units[action.targetId];
      const stats = statsOf(attacker);
      stats.attacks += 1;
      stats.damage += action.damage;
      firstAttackRound ??= currentRound(ctx);
      if (action.killed) {
        stats.kills += 1;
        statsOf(target).losses += 1;
      }
    }
  }
};

// Daño máximo combinado que las unidades de `player` podrían hacer en un turno (moviéndose si hace falta)
// a una unidad enemiga de tipo `probe` en cada casilla. Un número por casilla, o null si es impasable.
// Si la casilla está ocupada, se quita a su ocupante para medirla. Es el peor caso: todos concentran el fuego.
export const threatMap = (G, { player = DEFENDER, probe = 'escalador' } = {}) => {
  const enemy = player === DEFENDER ? ATTACKER : DEFENDER;
  return G.terrain.map((terrain, index) => {
    if (terrain === 'penasco') return null;
    const units = { ...G.units };
    const cells = [...G.cells];
    if (cells[index]) delete units[cells[index]];
    units.sonda = createUnit('sonda', probe, enemy, index);
    cells[index] = 'sonda';
    const H = { ...G, units, cells };

    let total = 0;
    for (const unit of unitsOf(H, player)) {
      const fresh = { ...unit, hasMoved: false, hasActed: false };
      const F = { ...H, units: { ...H.units, [unit.id]: fresh } };
      let best = 0;
      for (const cell of [fresh.position, ...reachableCells(F, unit.id)]) {
        const M = withUnitAt(F, unit.id, cell);
        if (canAttack(M, unit.id, 'sonda')) best = Math.max(best, computeDamage(M, unit.id, 'sonda'));
      }
      total += best;
    }
    return total;
  });
};

// Texto del mapa de amenaza: una fila por fila del mapa (la 0 arriba), `W` marca muros y `##` lo impasable
export const formatThreatMap = (G, values) => {
  const { width, height } = G.map;
  const header = ('   ' + Array.from({ length: width }, (_, x) => String(x).padStart(3) + ' ').join('')).trimEnd();
  const rows = Array.from({ length: height }, (_, y) => {
    const cells = Array.from({ length: width }, (_, x) => {
      const index = y * width + x;
      if (values[index] === null) return ' ## ';
      return String(values[index]).padStart(3) + (G.terrain[index] === 'muro' ? 'W' : ' ');
    });
    return (String(y).padStart(2) + ' ' + cells.join('')).trimEnd();
  });
  return [header, ...rows].join('\n');
};

// Casillas que la unidad puede atacar sin moverse (p. ej. la cobertura de una artillería)
export const coverage = (G, unitId) => {
  const unit = G.units[unitId];
  const enemy = unit.player === DEFENDER ? ATTACKER : DEFENDER;
  return G.terrain
    .map((_, index) => index)
    .filter(index => {
      if (index === unit.position || G.terrain[index] === 'penasco') return false;
      const units = { ...G.units, sonda: createUnit('sonda', 'infanteriaUs', enemy, index) };
      return canAttack({ ...G, units }, unitId, 'sonda');
    })
    .map(index => toCoord(index, G.map.width));
};
