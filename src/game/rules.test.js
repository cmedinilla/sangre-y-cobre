import { describe, expect, it } from 'vitest';
import { attackTargets, canAttack, computeDamage, hasLineOfSight, reachableCells } from './rules';
import { at, makeState } from './testUtils';

describe('movimiento', () => {
  it('limita el movimiento al valor de la unidad', () => {
    // Infantería: movimiento 3
    const G = makeState({ width: 7, height: 1, units: [['a', 'infanteriaUs', '1', 0, 0]] });
    const reachable = reachableCells(G, 'a');
    expect(reachable).toContain(at(G, 3, 0));
    expect(reachable).not.toContain(at(G, 4, 0));
    expect(reachable).not.toContain(at(G, 0, 0));
  });

  it('cobra extra por subir y por bosque', () => {
    const G = makeState({
      width: 5, height: 1,
      units: [['a', 'infanteriaUs', '1', 0, 0]],
      overrides: { '1,0': { elevation: 1 }, '2,0': { elevation: 1, terrain: 'bosque' } },
    });
    // Subir a (1,0) cuesta 2; entrar al bosque cuesta 2 más
    const reachable = reachableCells(G, 'a');
    expect(reachable).toContain(at(G, 1, 0));
    expect(reachable).not.toContain(at(G, 2, 0));
  });

  it('no permite subir dos niveles de golpe ni cruzar muros', () => {
    const G = makeState({
      width: 3, height: 2,
      units: [['a', 'infanteriaUs', '1', 0, 0]],
      overrides: { '1,0': { elevation: 2 }, '0,1': { terrain: 'muro' } },
    });
    const reachable = reachableCells(G, 'a');
    expect(reachable).not.toContain(at(G, 1, 0));
    expect(reachable).not.toContain(at(G, 0, 1));
  });

  it('atraviesa aliados pero no enemigos, y no termina en casillas ocupadas', () => {
    const G = makeState({
      width: 4, height: 2,
      units: [
        ['a', 'infanteriaUs', '1', 0, 0],
        ['ally', 'tirador', '1', 1, 0],
        ['enemy', 'cadete', '0', 0, 1],
      ],
    });
    const reachable = reachableCells(G, 'a');
    expect(reachable).toContain(at(G, 2, 0));
    expect(reachable).not.toContain(at(G, 1, 0));
    expect(reachable).not.toContain(at(G, 0, 1));
  });
});

describe('ataque', () => {
  it('respeta el alcance', () => {
    const G = makeState({
      width: 6, height: 1,
      units: [['t', 'tirador', '1', 0, 0], ['near', 'cadete', '0', 3, 0], ['far', 'cadete', '0', 4, 0]],
    });
    expect(attackTargets(G, 't')).toEqual(['near']);
  });

  it('da +1 de alcance a las unidades a distancia que disparan desde arriba', () => {
    const G = makeState({
      width: 6, height: 1,
      units: [['t', 'tirador', '1', 0, 0], ['far', 'cadete', '0', 4, 0]],
      overrides: { '0,0': { elevation: 1 } },
    });
    expect(canAttack(G, 't', 'far')).toBe(true);
  });

  it('los muros y las alturas intermedias bloquean la línea de visión', () => {
    const walled = makeState({ width: 4, height: 1, overrides: { '1,0': { terrain: 'muro' } } });
    expect(hasLineOfSight(walled, at(walled, 0, 0), at(walled, 3, 0))).toBe(false);

    const hill = makeState({ width: 4, height: 1, overrides: { '1,0': { elevation: 2 } } });
    expect(hasLineOfSight(hill, at(hill, 0, 0), at(hill, 3, 0))).toBe(false);

    const open = makeState({ width: 4, height: 1 });
    expect(hasLineOfSight(open, at(open, 0, 0), at(open, 3, 0))).toBe(true);
  });

  it('no permite atacar aliados', () => {
    const G = makeState({ units: [['a', 'infanteriaUs', '1', 0, 0], ['b', 'tirador', '1', 1, 0]] });
    expect(canAttack(G, 'a', 'b')).toBe(false);
  });
});

describe('daño', () => {
  // Infantería (ataque 4) contra infantería (defensa 2): 4 + 2 - 2 = 4
  const duel = (overrides) => makeState({
    units: [['a', 'infanteriaUs', '1', 0, 0], ['d', 'infanteriaMx', '0', 1, 0]],
    overrides,
  });

  it('calcula el daño base', () => {
    expect(computeDamage(duel(), 'a', 'd')).toBe(4);
  });

  it('aplica la ventaja de altura en ambos sentidos', () => {
    expect(computeDamage(duel({ '0,0': { elevation: 1 } }), 'a', 'd')).toBe(5);
    expect(computeDamage(duel({ '1,0': { elevation: 1 } }), 'a', 'd')).toBe(3);
  });

  it('aplica la cobertura del terreno del defensor', () => {
    expect(computeDamage(duel({ '1,0': { terrain: 'bosque' } }), 'a', 'd')).toBe(3);
  });

  it('nunca hace menos de 1 de daño', () => {
    const G = makeState({
      units: [['a', 'cadete', '0', 0, 0], ['d', 'cadete', '1', 1, 0]],
      overrides: { '1,0': { terrain: 'castillo', elevation: 1 } },
    });
    expect(computeDamage(G, 'a', 'd')).toBe(1);
  });
});

describe('unidades especiales', () => {
  it('la artillería no dispara a quemarropa', () => {
    const G = makeState({
      width: 6, height: 1,
      units: [['art', 'artilleria', '0', 0, 0], ['near', 'infanteriaUs', '1', 1, 0], ['far', 'infanteriaUs', '1', 4, 0]],
    });
    expect(attackTargets(G, 'art')).toEqual(['far']);
  });

  it('la artillería no dispara después de moverse', () => {
    const G = makeState({
      width: 6, height: 1,
      units: [['art', 'artilleria', '0', 0, 0], ['far', 'infanteriaUs', '1', 3, 0]],
    });
    G.units.art.hasMoved = true;
    expect(canAttack(G, 'art', 'far')).toBe(false);
  });

  it('solo la unidad de asalto sube a muros sin escala', () => {
    const G = makeState({
      width: 3, height: 1,
      units: [['esc', 'escalador', '1', 0, 0], ['inf', 'infanteriaUs', '1', 2, 0]],
      overrides: { '1,0': { terrain: 'muro' } },
    });
    expect(reachableCells(G, 'esc')).toContain(at(G, 1, 0));
    expect(reachableCells(G, 'inf')).not.toContain(at(G, 1, 0));

    G.ladders[at(G, 1, 0)] = '1';
    expect(reachableCells(G, 'inf')).toContain(at(G, 1, 0));
  });

  it('las escalas no sirven al bando contrario', () => {
    const G = makeState({
      width: 3, height: 1,
      units: [['mx', 'infanteriaMx', '0', 0, 0]],
      overrides: { '1,0': { terrain: 'muro' } },
    });
    G.ladders[at(G, 1, 0)] = '1';
    expect(reachableCells(G, 'mx')).not.toContain(at(G, 1, 0));
  });

  it('los peñascos son intransitables', () => {
    const G = makeState({
      width: 3, height: 1,
      units: [['esc', 'escalador', '1', 0, 0]],
      overrides: { '1,0': { terrain: 'penasco' } },
    });
    expect(reachableCells(G, 'esc')).toEqual([]);
  });
});
