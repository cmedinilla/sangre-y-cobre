import { describe, expect, it } from 'vitest';
import { Client } from 'boardgame.io/client';
import { TurnOrder } from 'boardgame.io/core';
import { ChapultepecGame, createInitialState } from './ChapultepecGame';
import { chooseAction, describeAIMove, nextAIMove, unitOptions } from './ai';
import { distance } from './grid';
import { at, makeState } from './testUtils';

// Despacha un move y falla si el juego lo rechazó (un move válido siempre avanza _stateID)
const dispatch = (client, name, ...args) => {
  const before = client.getState()._stateID;
  client.moves[name](...args);
  expect(client.getState()._stateID, `${name}(${args.join(', ')}) fue rechazado`).toBe(before + 1);
};

// Traduce la acción de la IA a moves, como lo hará el modo un jugador
const play = (client, { unitId, moveTo, targetId }) => {
  if (moveTo !== null) {
    dispatch(client, 'moveUnit', unitId, moveTo);
    if (client.getState().ctx.gameover) return;
  }
  if (targetId !== null) dispatch(client, 'attack', unitId, targetId);
  else dispatch(client, 'wait', unitId);
};

const makeClient = (stateOptions) => {
  const client = Client({
    game: {
      ...ChapultepecGame,
      setup: () => makeState(stateOptions),
      turn: { ...ChapultepecGame.turn, order: TurnOrder.DEFAULT },
    },
    numPlayers: 2,
  });
  client.start();
  return client;
};

describe('IA de utilidad: opciones', () => {
  it('ataca desde su casilla actual cuando moverse no mejora nada', () => {
    const G = makeState({
      width: 4, height: 1,
      units: [['us', 'tirador', '1', 0, 0], ['mx', 'cadete', '0', 3, 0]],
    });
    expect(chooseAction(G, '1')).toEqual({ unitId: 'us', moveTo: null, targetId: 'mx' });
  });

  it('una unidad que ya se movió solo puede atacar desde donde está o esperar', () => {
    const G = makeState({
      width: 5, height: 5,
      units: [['us', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 4, 4]],
    });
    G.units.us.hasMoved = true;
    const options = unitOptions(G, 'us');
    expect(options.length).toBeGreaterThan(0);
    expect(options.every(option => option.moveTo === null)).toBe(true);
    expect(chooseAction(G, '1')).toEqual({ unitId: 'us', moveTo: null, targetId: null });
  });

  it('la artillería nunca se mueve y ataca en la misma acción', () => {
    const G = makeState({
      width: 6, height: 1,
      units: [['art', 'artilleria', '0', 0, 0], ['us', 'infanteriaUs', '1', 3, 0]],
    });
    const options = unitOptions(G, 'art');
    expect(options.some(option => option.moveTo !== null)).toBe(true);
    expect(options.some(option => option.moveTo !== null && option.targetId !== null)).toBe(false);
    expect(chooseAction(G, '0')).toEqual({ unitId: 'art', moveTo: null, targetId: 'us' });
  });

  it('no muta el estado que recibe', () => {
    const G = createInitialState();
    const copy = structuredClone(G);
    chooseAction(G, '1');
    chooseAction(G, '0');
    expect(G).toEqual(copy);
  });
});

describe('IA de utilidad: puntuación', () => {
  it('prefiere el golpe más fuerte desde la misma casilla', () => {
    // Infantería US (ataque 4): 5 de daño al tirador (defensa 1), 2 al cadete (defensa 4)
    const G = makeState({
      width: 3, height: 3,
      units: [
        ['us', 'infanteriaUs', '1', 1, 1],
        ['tir', 'tirador', '0', 0, 1],
        ['cad', 'cadete', '0', 2, 1],
      ],
    });
    const here = unitOptions(G, 'us').filter(option => option.moveTo === null && option.targetId !== null);
    const best = here.reduce((a, b) => (b.utility > a.utility ? b : a));
    expect(best.targetId).toBe('tir');
  });

  it('remata a un enemigo antes que herir a otro que sobrevive', () => {
    const G = makeState({
      width: 3, height: 1,
      units: [
        ['a', 'infanteriaMx', '0', 0, 0],
        ['us', 'infanteriaUs', '1', 1, 0],
        ['b', 'infanteriaMx', '0', 2, 0],
      ],
    });
    G.units.us.hasMoved = true;
    G.units.b.hp = 3;
    expect(chooseAction(G, '1')).toEqual({ unitId: 'us', moveTo: null, targetId: 'b' });
  });

  it('México elige la casilla menos expuesta entre dos que permiten el mismo ataque', () => {
    // El tirador puede disparar al cañón desde (5,0) o desde (7,0);
    // en (5,0) el cañón lo alcanza, en (7,0) está dentro de su distancia mínima
    const G = makeState({
      width: 9, height: 1,
      units: [['mx', 'tirador', '0', 5, 0], ['art', 'artilleria', '1', 8, 0]],
    });
    expect(chooseAction(G, '0')).toEqual({ unitId: 'mx', moveTo: at(G, 7, 0), targetId: 'art' });
  });

  // Atacar al cadete desde (4,0) hace 2 de daño pero expone a la unidad a 7 de daño (cadete y una línea);
  // retirarse a (0,0) la deja fuera del alcance de todos
  const exposedAttack = (attacker, defender) => makeState({
    width: 8, height: 1,
    units: [
      ['u', 'infanteriaUs', attacker, 2, 0],
      ['cad', 'cadete', defender, 5, 0],
      ['lin1', 'infanteriaMx', defender, 6, 0],
      ['lin2', 'infanteriaMx', defender, 7, 0],
    ],
  });

  it('EEUU asalta aunque quede expuesto', () => {
    const G = exposedAttack('1', '0');
    expect(chooseAction(G, '1')).toEqual({ unitId: 'u', moveTo: at(G, 4, 0), targetId: 'cad' });
  });

  it('México no se expone en vano', () => {
    const G = exposedAttack('0', '1');
    expect(chooseAction(G, '0')).toEqual({ unitId: 'u', moveTo: at(G, 0, 0), targetId: null });
  });

  it('sin enemigos al alcance avanza hacia la casilla objetivo', () => {
    const G = makeState({
      width: 5, height: 5,
      objectives: [[4, 0]],
      units: [['us', 'infanteriaUs', '1', 0, 4]],
    });
    const action = chooseAction(G, '1');
    expect(action.targetId).toBeNull();
    // Movimiento 3 desde (0,4): lo más cerca que puede quedar de (4,0) es a distancia 5
    expect(distance(action.moveTo, at(G, 4, 0), G.map.width)).toBe(5);
  });

  it('rodea un acantilado hacia la rampa aunque se aleje en línea recta del objetivo', () => {
    // La fila 0 está un nivel más arriba y solo se sube por la rampa de la columna 0.
    // El objetivo (4,0) queda justo encima de (4,1), pero desde ahí no hay subida
    const G = makeState({
      width: 5, height: 3,
      objectives: [[4, 0]],
      units: [['us', 'infanteriaUs', '1', 3, 2]],
      overrides: {
        '0,0': { terrain: 'rampa', elevation: 1 }, '1,0': { elevation: 1 }, '2,0': { elevation: 1 },
        '3,0': { elevation: 1 }, '4,0': { elevation: 1 }, '0,1': { terrain: 'rampa' },
      },
    });
    const action = chooseAction(G, '1');
    expect(action.targetId).toBeNull();
    // Movimiento 3 desde (3,2): (0,2) y (1,1) quedan a 7 puntos del objetivo por la rampa; (4,1), a 10
    expect([at(G, 0, 2), at(G, 1, 1)]).toContain(action.moveTo);
  });

  it('EEUU toma la casilla objetivo aunque pueda rematar a alguien', () => {
    const G = makeState({
      width: 3, height: 2,
      objectives: [[2, 0]],
      units: [['us', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 0, 1]],
    });
    G.units.mx.hp = 1;
    expect(chooseAction(G, '1')).toEqual({ unitId: 'us', moveTo: at(G, 2, 0), targetId: null });
  });
});

describe('IA de utilidad: decisiones y turnos', () => {
  it('es determinista: mismo estado, misma acción', () => {
    const G = createInitialState();
    expect(chooseAction(G, '1')).toEqual(chooseAction(structuredClone(G), '1'));
    expect(chooseAction(G, '0')).toEqual(chooseAction(structuredClone(G), '0'));
  });

  it('completa el turno: todas las unidades actúan y el turno pasa al rival', () => {
    const client = makeClient({
      width: 6, height: 3,
      units: [
        ['mx', 'infanteriaMx', '0', 0, 0],
        ['mx2', 'cadete', '0', 0, 2],
        ['us', 'tirador', '1', 5, 0],
      ],
    });
    let actions = 0;
    while (client.getState().ctx.currentPlayer === '0') {
      const action = chooseAction(client.getState().G, '0');
      expect(action).not.toBeNull();
      play(client, action);
      actions++;
    }
    expect(actions).toBe(2);
    const { G } = client.getState();
    expect(G.units.mx.hasActed && G.units.mx2.hasActed).toBe(true);
    expect(chooseAction(G, '0')).toBeNull();
  });

  it('juega una partida completa IA contra IA en Chapultepec sin acciones inválidas', () => {
    const client = Client({ game: ChapultepecGame, numPlayers: 2 });
    client.start();
    for (let steps = 0; !client.getState().ctx.gameover; steps++) {
      expect(steps).toBeLessThan(1000);
      const { G, ctx } = client.getState();
      const action = chooseAction(G, ctx.currentPlayer);
      expect(action).not.toBeNull();
      play(client, action);
    }
    expect(['0', '1']).toContain(client.getState().ctx.gameover.winner);
  });
});

describe('IA de utilidad: un move a la vez', () => {
  it('tras mover una unidad, su siguiente move es atacar o esperar con esa misma unidad', () => {
    const G = makeState({
      width: 4, height: 1,
      units: [['mx', 'infanteriaMx', '0', 0, 0], ['us', 'infanteriaUs', '1', 3, 0]],
    });
    expect(nextAIMove(G, '0')).toEqual({ move: 'moveUnit', args: ['mx', at(G, 2, 0)] });
    G.cells[0] = null;
    G.cells[at(G, 2, 0)] = 'mx';
    G.units.mx.position = at(G, 2, 0);
    G.units.mx.hasMoved = true;
    expect(nextAIMove(G, '0')).toEqual({ move: 'attack', args: ['mx', 'us'] });
  });

  it('termina primero la unidad que ya se movió aunque otra tenga mejor opción', () => {
    const G = makeState({
      width: 5, height: 1,
      units: [
        ['a', 'cadete', '0', 0, 0],
        ['b', 'infanteriaMx', '0', 3, 0],
        ['us', 'tirador', '1', 4, 0],
      ],
    });
    G.units.a.hasMoved = true;
    expect(nextAIMove(G, '0')).toEqual({ move: 'wait', args: ['a'] });
  });

  it('devuelve null cuando todas las unidades del bando actuaron', () => {
    const G = makeState({ units: [['mx', 'cadete', '0', 0, 0], ['us', 'tirador', '1', 4, 4]] });
    G.units.mx.hasActed = true;
    expect(nextAIMove(G, '0')).toBeNull();
  });

  it('juega una partida completa en Chapultepec despachando un move a la vez', () => {
    const client = Client({ game: ChapultepecGame, numPlayers: 2 });
    client.start();
    for (let steps = 0; !client.getState().ctx.gameover; steps++) {
      expect(steps).toBeLessThan(2000);
      const { G, ctx } = client.getState();
      const next = nextAIMove(G, ctx.currentPlayer);
      expect(next).not.toBeNull();
      dispatch(client, next.move, ...next.args);
    }
    expect(['0', '1']).toContain(client.getState().ctx.gameover.winner);
  });
});

describe('IA de utilidad: anuncio del move', () => {
  const G = makeState({
    width: 5, height: 1,
    units: [['us', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 4, 0]],
  });

  it('describe un movimiento con su casilla de destino', () => {
    const next = { move: 'moveUnit', args: ['us', at(G, 2, 0)] };
    expect(describeAIMove(G, next)).toEqual({ unitId: 'us', position: at(G, 0, 0), moveTo: at(G, 2, 0), targetId: null });
  });

  it('describe un ataque con su objetivo', () => {
    expect(describeAIMove(G, { move: 'attack', args: ['us', 'mx'] }))
      .toEqual({ unitId: 'us', position: at(G, 0, 0), moveTo: null, targetId: 'mx' });
  });

  it('describe una espera sin destino ni objetivo', () => {
    expect(describeAIMove(G, { move: 'wait', args: ['us'] }))
      .toEqual({ unitId: 'us', position: at(G, 0, 0), moveTo: null, targetId: null });
  });

  it('sin move no hay anuncio, y no muta el estado', () => {
    const before = JSON.stringify(G);
    expect(describeAIMove(G, null)).toBeNull();
    describeAIMove(G, nextAIMove(G, '1'));
    expect(JSON.stringify(G)).toBe(before);
  });
});
