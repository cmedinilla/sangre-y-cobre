// src/game/ai.js
// IA de utilidad simple: para cada unidad sin actuar evalúa las casillas alcanzables y los ataques
// posibles desde cada una, y elige la opción con mayor "daño hecho menos daño recibido".
// Es pura y determinista: no muta G ni usa azar. Decide una acción a la vez; quien la llama
// despacha los moves y vuelve a pedir acción con el estado nuevo.

import { distance } from './grid';
import { ATTACKER, DEFENDER, attackTargets, canAttack, computeDamage, reachableCells, unitsOf } from './rules';

// Pesos de la función de utilidad (balance de la IA)
export const BONO_ELIMINAR = 3;
// Peso del daño que podría recibir la unidad, por bando. México defiende y conserva sus tropas;
// EEUU asalta y acepta bajas: con cualquier peso > 0 su infantería no cruzaba la puerta del Castillo
export const PESO_RIESGO = { [DEFENDER]: 1, [ATTACKER]: 0 };
// Solo desempata: multiplicado por la distancia máxima del mapa queda por debajo de 1 punto de daño
export const PESO_AVANCE = 0.01;

const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

// Estado mínimo para preguntar a las reglas por un ataque hipotético:
// canAttack y computeDamage solo leen al atacante, al objetivo, el mapa, el terreno y la elevación
const hypotheticalDamage = (G, attacker, target) => {
  const H = { ...G, units: { [attacker.id]: attacker, [target.id]: target } };
  return canAttack(H, attacker.id, target.id) ? computeDamage(H, attacker.id, target.id) : 0;
};

// Casillas desde donde cada enemigo podría atacar en su próximo turno (se calcula una vez por llamada)
const enemyThreats = (G, player) =>
  Object.values(G.units)
    .filter(unit => unit.player !== player)
    .sort(byId)
    .map(enemy => ({
      enemy,
      origins: [enemy.position, ...reachableCells(G, enemy.id)],
    }));

// Daño máximo que cada enemigo podría hacer a `unit` si estuviera en `cell`
const threatsAt = (G, unit, cell, threats) => {
  const target = { ...unit, position: cell };
  return threats.map(({ enemy, origins }) => {
    let worst = 0;
    for (const origin of origins) {
      // En su turno el enemigo tendrá las acciones reiniciadas: moverse cuenta como `hasMoved`
      const attacker = { ...enemy, position: origin, hasMoved: origin !== enemy.position };
      worst = Math.max(worst, hypotheticalDamage(G, attacker, target));
    }
    return { enemyId: enemy.id, damage: worst };
  });
};

const advanceScore = (G, cell) => {
  const { objectives } = G.scenario;
  if (objectives.length === 0) return 0;
  return -Math.min(...objectives.map(index => distance(cell, index, G.map.width)));
};

// Todas las opciones de una unidad con su utilidad, en orden estable
export const unitOptions = (G, unitId, threats = enemyThreats(G, G.units[unitId].player)) => {
  const unit = G.units[unitId];
  const cells = unit.hasMoved
    ? [unit.position]
    : [unit.position, ...reachableCells(G, unitId).sort((a, b) => a - b)];
  const options = [];

  for (const cell of cells) {
    const moveTo = cell === unit.position ? null : cell;
    const moved = { ...unit, position: cell, hasMoved: unit.hasMoved || moveTo !== null };
    const H = { ...G, units: { ...G.units, [unitId]: moved } };
    const threatList = threatsAt(G, moved, cell, threats);
    const totalRisk = threatList.reduce((sum, t) => sum + t.damage, 0);
    const winsGame = unit.player === ATTACKER && G.scenario.objectives.includes(cell);
    const advance = PESO_AVANCE * advanceScore(G, cell);

    const targets = attackTargets(H, unitId).sort();
    for (const targetId of [null, ...targets]) {
      let dealt = 0;
      let kills = false;
      let risk = totalRisk;
      if (targetId !== null) {
        const target = G.units[targetId];
        const damage = computeDamage(H, unitId, targetId);
        dealt = Math.min(damage, target.hp);
        kills = damage >= target.hp;
        // Un enemigo eliminado ya no puede contraatacar
        if (kills) risk -= threatList.find(t => t.enemyId === targetId)?.damage ?? 0;
      }
      const utility = winsGame
        ? Infinity
        : dealt + (kills ? BONO_ELIMINAR : 0) - PESO_RIESGO[unit.player] * risk + advance;
      options.push({ unitId, moveTo, targetId, utility });
    }
  }
  return options;
};

// Siguiente acción de la IA para `playerID`: { unitId, moveTo, targetId } o null si todas sus unidades actuaron.
// moveTo null: no se mueve. targetId null: espera en lugar de atacar.
export const chooseAction = (G, playerID) => {
  const pending = unitsOf(G, playerID).filter(unit => !unit.hasActed).sort(byId);
  if (pending.length === 0) return null;

  const threats = enemyThreats(G, playerID);
  let best = null;
  for (const unit of pending) {
    for (const option of unitOptions(G, unit.id, threats)) {
      if (best === null || option.utility > best.utility) best = option;
    }
  }
  const { unitId, moveTo, targetId } = best;
  return { unitId, moveTo, targetId };
};

// Traduce una opción a un move de boardgame.io
const toMove = ({ unitId, moveTo, targetId }) => {
  if (moveTo !== null) return { move: 'moveUnit', args: [unitId, moveTo] };
  if (targetId !== null) return { move: 'attack', args: [unitId, targetId] };
  return { move: 'wait', args: [unitId] };
};

// Siguiente move de la IA, uno a la vez: { move: 'moveUnit' | 'attack' | 'wait', args } o null si no queda nada.
// Una unidad que ya se movió termina su acción antes de que actúe otra; el ataque se decide sobre el estado real.
export const nextAIMove = (G, playerID) => {
  const moved = unitsOf(G, playerID).filter(unit => unit.hasMoved && !unit.hasActed).sort(byId)[0];
  if (moved) {
    let best = null;
    for (const option of unitOptions(G, moved.id)) {
      if (best === null || option.utility > best.utility) best = option;
    }
    return toMove(best);
  }
  const action = chooseAction(G, playerID);
  return action && toMove(action);
};

// Anuncio de un move de la IA para que el tablero lo muestre antes de ejecutarlo:
// { unitId, position, moveTo, targetId } (moveTo y targetId en null cuando no aplican), o null sin move.
export const describeAIMove = (G, next) => {
  if (!next) return null;
  const [unitId, arg] = next.args;
  return {
    unitId,
    position: G.units[unitId].position,
    moveTo: next.move === 'moveUnit' ? arg : null,
    targetId: next.move === 'attack' ? arg : null,
  };
};
