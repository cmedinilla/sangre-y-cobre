// src/game/ChapultepecGame.js

import { INVALID_MOVE, TurnOrder } from 'boardgame.io/core';
import { toIndex } from './grid';
import { createUnit } from './units';
import { CHAPULTEPEC_MAP } from './maps/chapultepec';
import {
  ATTACKER, DEFENDER, canAttack, checkVictory, computeDamage, currentRound, movePath, unitsOf,
} from './rules';

export const PLAYER_NAMES = { '0': 'México', '1': 'EEUU' };

const MAX_LOG = 30;

// Entrada del registro: { id, kind: 'ronda' | 'ataque' | 'caida' | 'escala', player, text }, la más nueva primero.
// El id crece siempre (también al descartar las viejas) para que la interfaz tenga claves estables
const log = (G, kind, player, text) => {
  G.log.unshift({ id: (G.log[0]?.id ?? 0) + 1, kind, player, text });
  if (G.log.length > MAX_LOG) G.log.pop();
};

// Última acción válida, para que el tablero la anime: cada una lleva un número mayor que la anterior
const recordAction = (G, action) => {
  G.lastAction = { id: (G.lastAction?.id ?? 0) + 1, ...action };
};

// La unidad existe, es del jugador en turno y todavía no ha terminado su acción
const ownActiveUnit = (G, playerID, unitId) => {
  const unit = G.units[unitId];
  if (!unit || unit.player !== playerID || unit.hasActed) return null;
  return unit;
};

export const createInitialState = (map = CHAPULTEPEC_MAP) => {
  const { width, height, terrain, elevation } = map;
  const cells = Array(width * height).fill(null);
  const units = {};

  map.units.forEach(([id, type, player, x, y]) => {
    const position = toIndex(x, y, width);
    units[id] = createUnit(id, type, player, position);
    cells[position] = id;
  });

  return {
    map: { width, height },
    terrain: [...terrain],
    elevation: [...elevation],
    cells,
    units,
    // Casillas de muro con escala colocada -> jugador que puede usarla
    ladders: {},
    scenario: {
      objectives: (map.objectives ?? []).map(([x, y]) => toIndex(x, y, width)),
      maxRounds: map.maxRounds ?? Infinity,
    },
    log: [],
    // { id, type: 'move' | 'attack' | 'wait', unitId, ... } de la última acción; null al empezar
    lastAction: null,
  };
};

export const ChapultepecGame = {
  name: 'sangre-y-bronce',

  setup: () => createInitialState(),

  turn: {
    // EEUU ataca primero; cada ronda es un turno de EEUU y uno de México
    order: TurnOrder.CUSTOM([ATTACKER, DEFENDER]),
    onBegin: ({ G, ctx }) => {
      unitsOf(G, ctx.currentPlayer).forEach(unit => {
        unit.hasMoved = false;
        unit.hasActed = false;
      });
      log(G, 'ronda', ctx.currentPlayer, `— Ronda ${currentRound(ctx)}: ${PLAYER_NAMES[ctx.currentPlayer]} —`);
    },
    // El turno termina solo cuando todas las unidades del jugador han actuado
    endIf: ({ G, ctx }) => unitsOf(G, ctx.currentPlayer).every(unit => unit.hasActed),
  },

  moves: {
    moveUnit: ({ G, playerID }, unitId, toIndex) => {
      const unit = ownActiveUnit(G, playerID, unitId);
      if (!unit || unit.hasMoved) return INVALID_MOVE;
      const path = movePath(G, unitId, toIndex);
      if (!path) return INVALID_MOVE;

      G.cells[unit.position] = null;
      G.cells[toIndex] = unitId;
      unit.position = toIndex;
      unit.hasMoved = true;
      recordAction(G, { type: 'move', unitId, path });

      // Mecánica característica: al subir a un muro, la unidad deja una escala para su bando
      if (unit.climbsWalls && G.terrain[toIndex] === 'muro' && G.ladders[toIndex] === undefined) {
        G.ladders[toIndex] = unit.player;
        log(G, 'escala', unit.player, `¡${unit.name} coloca una escala en el muro!`);
      }
    },

    attack: ({ G, playerID }, attackerId, targetId) => {
      const attacker = ownActiveUnit(G, playerID, attackerId);
      if (!attacker || !canAttack(G, attackerId, targetId)) return INVALID_MOVE;

      const target = G.units[targetId];
      const damage = computeDamage(G, attackerId, targetId);
      target.hp = Math.max(0, target.hp - damage);
      attacker.hasMoved = true;
      attacker.hasActed = true;
      log(G, 'ataque', attacker.player, `${attacker.name} ataca a ${target.name}: -${damage} HP`);
      const killed = target.hp === 0;
      recordAction(G, { type: 'attack', unitId: attackerId, targetId, targetPosition: target.position, damage, killed });

      if (killed) {
        G.cells[target.position] = null;
        delete G.units[targetId];
        log(G, 'caida', target.player, `${target.name} ha caído`);
      }
    },

    // Termina la acción de la unidad sin atacar
    wait: ({ G, playerID }, unitId) => {
      const unit = ownActiveUnit(G, playerID, unitId);
      if (!unit) return INVALID_MOVE;
      unit.hasMoved = true;
      unit.hasActed = true;
      recordAction(G, { type: 'wait', unitId });
    },
  },

  endIf: ({ G, ctx }) => checkVictory(G, ctx),
};
