import { describe, expect, it } from 'vitest';
import { Client } from 'boardgame.io/client';
import { TurnOrder } from 'boardgame.io/core';
import { ChapultepecGame, createInitialState } from './ChapultepecGame';
import { reachableCells } from './rules';
import { at, makeState } from './testUtils';

// En los escenarios de prueba juega primero México ('0') para simplificar; el orden real se prueba aparte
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

const twoVsOne = {
  width: 6, height: 3,
  units: [
    ['mx', 'infanteriaMx', '0', 0, 0],
    ['mx2', 'cadete', '0', 0, 2],
    ['us', 'tirador', '1', 5, 0],
  ],
};

describe('ChapultepecGame', () => {
  it('arranca con el mapa de Chapultepec y EEUU mueve primero', () => {
    const client = Client({ game: ChapultepecGame, numPlayers: 2 });
    const { G, ctx } = client.getState();
    expect(G.map).toEqual({ width: 12, height: 16 });
    expect(Object.keys(G.units)).toHaveLength(19);
    expect(G.scenario.objectives).toHaveLength(2);
    expect(ctx.currentPlayer).toBe('1');
  });

  it('el mapa no deja unidades sobre casillas intransitables', () => {
    const { G } = Client({ game: ChapultepecGame, numPlayers: 2 }).getState();
    Object.values(G.units).forEach(unit => {
      expect(['muro', 'penasco']).not.toContain(G.terrain[unit.position]);
    });
  });

  it('hay camino desde el pie del cerro hasta el objetivo, por la puerta y por los muros', () => {
    const G = createInitialState();
    // Sin defensores y con movimiento ilimitado, para probar solo la geometría del mapa
    Object.values(G.units).filter(unit => unit.player === '0').forEach(unit => {
      G.cells[unit.position] = null;
      delete G.units[unit.id];
    });
    ['usa_inf_1', 'usa_esc_1'].forEach(id => {
      G.units[id].movement = 99;
      expect(reachableCells(G, id)).toEqual(expect.arrayContaining(G.scenario.objectives));
    });
    const wallTiles = G.terrain.flatMap((terrain, index) => (terrain === 'muro' ? [index] : []));
    expect(reachableCells(G, 'usa_inf_1').some(index => wallTiles.includes(index))).toBe(false);
    expect(reachableCells(G, 'usa_esc_1').some(index => wallTiles.includes(index))).toBe(true);
  });

  it('mueve dentro del rango y rechaza movimientos fuera de rango', () => {
    const client = makeClient(twoVsOne);
    client.moves.moveUnit('mx', at(client.getState().G, 5, 2));
    expect(client.getState().G.units.mx.position).toBe(0);

    client.moves.moveUnit('mx', at(client.getState().G, 2, 0));
    const { G } = client.getState();
    expect(G.units.mx.position).toBe(at(G, 2, 0));
    expect(G.cells[0]).toBeNull();
    expect(G.units.mx.hasMoved).toBe(true);
  });

  it('no permite mover dos veces ni mover unidades ajenas', () => {
    const client = makeClient(twoVsOne);
    const G0 = client.getState().G;
    client.moves.moveUnit('us', at(G0, 4, 0));
    expect(client.getState().G.units.us.position).toBe(at(G0, 5, 0));

    client.moves.moveUnit('mx', at(G0, 1, 0));
    client.moves.moveUnit('mx', at(G0, 2, 0));
    expect(client.getState().G.units.mx.position).toBe(at(G0, 1, 0));
  });

  it('pasa el turno con endTurn y reinicia las acciones del siguiente jugador', () => {
    const client = makeClient(twoVsOne);
    client.moves.moveUnit('mx', at(client.getState().G, 1, 0));
    client.events.endTurn();
    expect(client.getState().ctx.currentPlayer).toBe('1');

    client.moves.wait('us');
    // El único soldado de EEUU actuó: el turno vuelve solo a México con las acciones reiniciadas
    const { G, ctx } = client.getState();
    expect(ctx.currentPlayer).toBe('0');
    expect(G.units.mx.hasMoved).toBe(false);
  });

  it('ataca tras moverse y aplica el daño', () => {
    const client = makeClient({
      width: 4, height: 1,
      units: [['mx', 'infanteriaMx', '0', 0, 0], ['us', 'infanteriaUs', '1', 3, 0]],
    });
    client.moves.moveUnit('mx', at(client.getState().G, 2, 0));
    client.moves.attack('mx', 'us');
    expect(client.getState().G.units.us.hp).toBe(11);
  });

  it('rechaza ataques fuera de alcance', () => {
    const client = makeClient(twoVsOne);
    client.moves.attack('mx', 'us');
    expect(client.getState().G.units.us.hp).toBe(8);
  });

  it('elimina unidades sin HP y declara victoria cuando un bando se queda sin unidades', () => {
    const client = makeClient({
      width: 2, height: 1,
      units: [['mx', 'infanteriaMx', '0', 0, 0], ['us', 'tirador', '1', 1, 0]],
    });
    // Infantería (4) contra tirador (defensa 1): 5 de daño por ataque, el tirador tiene 8 HP
    client.moves.attack('mx', 'us');
    client.moves.wait('us');
    client.moves.attack('mx', 'us');

    const { G, ctx } = client.getState();
    expect(G.units.us).toBeUndefined();
    expect(G.cells[1]).toBeNull();
    expect(ctx.gameover).toEqual({ winner: '0', reason: 'eliminacion' });
  });

  it('la unidad de asalto coloca una escala que el resto de su bando puede usar', () => {
    const client = makeClient({
      width: 3, height: 3,
      units: [
        ['esc', 'escalador', '0', 0, 2],
        ['inf', 'infanteriaUs', '0', 1, 2],
        ['mx', 'cadete', '1', 2, 0],
      ],
      overrides: { '0,1': { terrain: 'muro' }, '1,1': { terrain: 'muro' }, '2,1': { terrain: 'muro' } },
    });
    const G0 = client.getState().G;
    // Sin escala, la infantería no puede subir al muro
    client.moves.moveUnit('inf', at(G0, 1, 1));
    expect(client.getState().G.units.inf.position).toBe(at(G0, 1, 2));

    client.moves.moveUnit('esc', at(G0, 0, 1));
    expect(client.getState().G.ladders[at(G0, 0, 1)]).toBe('0');

    // Siguiente ronda: la unidad de asalto avanza y la infantería sube por la escala
    client.events.endTurn();
    client.events.endTurn();
    client.moves.moveUnit('esc', at(G0, 0, 0));
    client.moves.moveUnit('inf', at(G0, 0, 1));
    expect(client.getState().G.units.inf.position).toBe(at(G0, 0, 1));
  });

  it('EEUU gana al ocupar el objetivo', () => {
    const client = makeClient({
      width: 3, height: 2,
      objectives: [[2, 0]],
      units: [['us', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 0, 1]],
    });
    client.events.endTurn();
    client.moves.moveUnit('us', at(client.getState().G, 2, 0));
    expect(client.getState().ctx.gameover).toEqual({ winner: '1', reason: 'castillo' });
  });

  it('México gana si resiste todas las rondas', () => {
    const client = makeClient({
      width: 3, height: 1,
      maxRounds: 1,
      units: [['mx', 'cadete', '0', 0, 0], ['us', 'infanteriaUs', '1', 2, 0]],
    });
    client.events.endTurn();
    expect(client.getState().ctx.gameover).toBeUndefined();
    client.events.endTurn();
    expect(client.getState().ctx.gameover).toEqual({ winner: '0', reason: 'resistencia' });
  });
});

describe('última acción', () => {
  it('no hay última acción al empezar', () => {
    expect(createInitialState().lastAction).toBeNull();
  });

  it('registra el movimiento con la ruta de menor costo', () => {
    const client = makeClient(twoVsOne);
    client.moves.moveUnit('mx', at(client.getState().G, 2, 0));
    const { G } = client.getState();
    expect(G.lastAction).toEqual({ id: 1, type: 'move', unitId: 'mx', path: [at(G, 0, 0), at(G, 1, 0), at(G, 2, 0)] });
  });

  it('registra el ataque letal aunque el objetivo ya no esté, con números crecientes', () => {
    const client = makeClient({
      width: 2, height: 1,
      units: [['mx', 'infanteriaMx', '0', 0, 0], ['us', 'tirador', '1', 1, 0]],
    });
    client.moves.attack('mx', 'us');
    expect(client.getState().G.lastAction).toEqual({
      id: 1, type: 'attack', unitId: 'mx', targetId: 'us', targetPosition: 1, damage: 5, killed: false,
    });
    client.moves.wait('us');
    expect(client.getState().G.lastAction).toEqual({ id: 2, type: 'wait', unitId: 'us' });
    client.moves.attack('mx', 'us');
    const { G } = client.getState();
    expect(G.units.us).toBeUndefined();
    expect(G.lastAction).toEqual({
      id: 3, type: 'attack', unitId: 'mx', targetId: 'us', targetPosition: 1, damage: 5, killed: true,
    });
  });

  it('un move rechazado no cambia la última acción', () => {
    const client = makeClient(twoVsOne);
    client.moves.moveUnit('mx', at(client.getState().G, 1, 0));
    const before = client.getState().G.lastAction;
    client.moves.moveUnit('mx', at(client.getState().G, 2, 0)); // ya se movió
    client.moves.attack('mx', 'us'); // fuera de alcance
    expect(client.getState().G.lastAction).toEqual(before);
  });
});

describe('registro de combate', () => {
  const texts = (G) => G.log.map(entry => entry.text);

  it('registra ronda, ataque y caída con tipo y bando, la más nueva primero', () => {
    const client = makeClient({
      width: 2, height: 1,
      units: [['mx', 'infanteriaMx', '0', 0, 0], ['us', 'tirador', '1', 1, 0]],
    });
    client.moves.attack('mx', 'us');
    client.moves.wait('us');
    client.moves.attack('mx', 'us');
    const { G } = client.getState();
    const [caida, ataque] = G.log;
    expect(caida).toMatchObject({ kind: 'caida', player: '1', text: 'Tirador ha caído' });
    expect(ataque).toMatchObject({ kind: 'ataque', player: '0', text: 'Infantería de línea ataca a Tirador: -5 HP' });
    expect(G.log.find(entry => entry.kind === 'ronda')).toMatchObject({ player: expect.any(String), text: expect.stringMatching(/^— Ronda \d+: (México|EEUU) —$/) });
    expect(texts(G)).toContain('Infantería de línea ataca a Tirador: -5 HP');
  });

  it('registra la escala con el bando de quien la coloca', () => {
    const client = makeClient({
      width: 2, height: 2,
      units: [['esc', 'escalador', '0', 0, 1], ['mx', 'cadete', '1', 1, 0]],
      overrides: { '0,0': { terrain: 'muro' } },
    });
    client.moves.moveUnit('esc', at(client.getState().G, 0, 0));
    expect(client.getState().G.log[0]).toMatchObject({ kind: 'escala', player: '0', text: '¡Asalto con escalas coloca una escala en el muro!' });
  });

  it('los id crecen y no se repiten aunque el registro descarte las entradas viejas', () => {
    const client = makeClient(twoVsOne);
    for (let i = 0; i < 40; i++) client.events.endTurn();
    const { G } = client.getState();
    expect(G.log).toHaveLength(30);
    const ids = G.log.map(entry => entry.id);
    expect(new Set(ids).size).toBe(30);
    expect(ids).toEqual([...ids].sort((a, b) => b - a));
    expect(ids[0]).toBeGreaterThan(30);
  });
});
