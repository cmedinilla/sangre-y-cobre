import { describe, expect, it } from 'vitest';
import {
  TERRAIN, attackTargets, bestAttackFrom, canAttack, computeDamage, damageBreakdown, hasLineOfSight, movePath, reachableCells, withUnitAt,
} from './rules';
import { createInitialState } from './ChapultepecGame';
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
      overrides: {
        '0,0': { terrain: 'rampa' },
        '1,0': { terrain: 'rampa', elevation: 1 },
        '2,0': { elevation: 1, terrain: 'bosque' },
      },
    });
    // Subir por la rampa a (1,0) cuesta 2; entrar al bosque cuesta 2 más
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

  it('un desnivel fuera de la rampa es un acantilado, al subir y al bajar', () => {
    // Planicie de altura 1 junto a una planicie y una rampa de altura 2
    const up = makeState({
      width: 3, height: 2,
      units: [['a', 'infanteriaUs', '1', 1, 1]],
      overrides: {
        '0,0': { elevation: 2 }, '1,0': { elevation: 2, terrain: 'rampa' }, '2,0': { elevation: 2 },
        '0,1': { elevation: 1 }, '1,1': { elevation: 1 }, '2,1': { elevation: 1 },
      },
    });
    expect(reachableCells(up, 'a').sort((x, y) => x - y)).toEqual([at(up, 0, 1), at(up, 2, 1)]);

    // Bajar de una planicie de altura 2 a una de altura 1 tampoco se puede
    const down = makeState({
      width: 2, height: 1,
      units: [['a', 'infanteriaUs', '1', 0, 0]],
      overrides: { '0,0': { elevation: 2 }, '1,0': { elevation: 1 } },
    });
    expect(reachableCells(down, 'a')).toEqual([]);
  });

  it('de rampa a rampa se sube y se baja', () => {
    const G = makeState({
      width: 3, height: 1,
      units: [['a', 'infanteriaUs', '1', 1, 0]],
      overrides: {
        '0,0': { terrain: 'rampa' },
        '1,0': { terrain: 'rampa', elevation: 1 },
        '2,0': { terrain: 'rampa', elevation: 2 },
      },
    });
    expect(reachableCells(G, 'a').sort((x, y) => x - y)).toEqual([at(G, 0, 0), at(G, 2, 0)]);
  });

  it('se sube a un muro desde cualquier terreno, con el costo del muro más la subida', () => {
    // Asalto con escalas (movimiento 3) en una planicie de altura 3 junto a un muro de altura 4: 2 + 1
    const G = makeState({
      width: 3, height: 1,
      units: [['esc', 'escalador', '1', 0, 0]],
      overrides: { '0,0': { elevation: 3 }, '1,0': { terrain: 'muro', elevation: 4 }, '2,0': { terrain: 'castillo', elevation: 4 } },
    });
    expect(reachableCells(G, 'esc')).toEqual([at(G, 1, 0)]);
    expect(movePath(G, 'esc', at(G, 1, 0))).toEqual([at(G, 0, 0), at(G, 1, 0)]);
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

describe('ruta del movimiento', () => {
  // Cada paso de la ruta va a una casilla vecina (distancia ortogonal 1)
  const steps = (G, path) => path.slice(1).map((cell, i) => {
    const [a, b] = [path[i], cell];
    return Math.abs((a % G.map.width) - (b % G.map.width)) + Math.abs(Math.floor(a / G.map.width) - Math.floor(b / G.map.width));
  });

  it('rodea el terreno intransitable con pasos entre vecinas', () => {
    // De (0,1) a (2,0): el peñasco en (1,1) obliga a subir por (0,0) y (1,0)
    const G = makeState({
      width: 3, height: 2,
      units: [['a', 'infanteriaUs', '1', 0, 1]],
      overrides: { '1,1': { terrain: 'penasco' } },
    });
    const path = movePath(G, 'a', at(G, 2, 0));
    expect(path).toEqual([at(G, 0, 1), at(G, 0, 0), at(G, 1, 0), at(G, 2, 0)]);
    expect(steps(G, path).every(d => d === 1)).toBe(true);
  });

  it('elige la ruta de menor costo total', () => {
    // A (1,1) por el bosque de (1,0) cuesta 2 + 1; por (0,1) cuesta 1 + 1
    const G = makeState({
      width: 2, height: 2,
      units: [['a', 'infanteriaUs', '1', 0, 0]],
      overrides: { '1,0': { terrain: 'bosque' } },
    });
    expect(movePath(G, 'a', at(G, 1, 1))).toEqual([at(G, 0, 0), at(G, 0, 1), at(G, 1, 1)]);
  });

  it('atraviesa aliados, nunca enemigos, y es siempre la misma', () => {
    const G = makeState({
      width: 4, height: 2,
      units: [
        ['a', 'infanteriaUs', '1', 0, 0],
        ['ally', 'tirador', '1', 1, 0],
        ['enemy', 'cadete', '0', 1, 1],
      ],
    });
    const path = movePath(G, 'a', at(G, 2, 0));
    expect(path).toEqual([at(G, 0, 0), at(G, 1, 0), at(G, 2, 0)]);
    expect(movePath(G, 'a', at(G, 2, 0))).toEqual(path);
  });

  it('no hay ruta a casillas no alcanzables u ocupadas', () => {
    const G = makeState({ width: 7, height: 1, units: [['a', 'infanteriaUs', '1', 0, 0], ['b', 'tirador', '1', 1, 0]] });
    expect(movePath(G, 'a', at(G, 5, 0))).toBeNull();
    expect(movePath(G, 'a', at(G, 1, 0))).toBeNull();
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

describe('desglose del daño', () => {
  it('da los términos de altura y cobertura', () => {
    // Tirador (ataque 5) en altura 1 contra infantería (defensa 2) en bosque a altura 0
    const G = makeState({
      width: 3, height: 1,
      units: [['t', 'tirador', '1', 0, 0], ['mx', 'infanteriaMx', '0', 2, 0]],
      overrides: { '0,0': { elevation: 1 }, '2,0': { terrain: 'bosque' } },
    });
    expect(damageBreakdown(G, 't', 'mx')).toEqual({ attack: 5, base: 2, height: 1, defense: 2, cover: 1, total: 5 });
  });

  it('desde abajo la altura resta y el total nunca baja de 1', () => {
    // Escalador (ataque 3) desde abajo contra cadete (defensa 4) en el castillo (cobertura 1)
    const G = makeState({
      width: 2, height: 1,
      units: [['e', 'escalador', '1', 0, 0], ['c', 'cadete', '0', 1, 0]],
      overrides: { '1,0': { terrain: 'castillo', elevation: 1 } },
    });
    expect(damageBreakdown(G, 'e', 'c')).toEqual({ attack: 3, base: 2, height: -1, defense: 4, cover: 1, total: 1 });
  });

  it('el total es la suma con mínimo 1 y coincide con computeDamage en todo el mapa de Chapultepec', () => {
    // Cada unidad, recolocada en cada casilla transitable, contra cada enemigo que tenga a tiro
    const G = createInitialState();
    const cells = G.terrain.map((_, index) => index).filter(index => TERRAIN[G.terrain[index]].passable);
    let checked = 0;
    for (const unit of Object.values(G.units)) {
      for (const cell of cells) {
        const H = withUnitAt(G, unit.id, cell);
        for (const targetId of attackTargets(H, unit.id)) {
          const b = damageBreakdown(H, unit.id, targetId);
          expect(b.total).toBe(Math.max(1, b.attack + b.base + b.height - b.defense - b.cover));
          expect(b.total).toBe(computeDamage(H, unit.id, targetId));
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
});

describe('mejor ataque tras moverse', () => {
  it('encuentra la casilla desde donde atacar a un enemigo a tres casillas', () => {
    const G = makeState({ width: 5, height: 1, units: [['a', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 3, 0]] });
    expect(canAttack(G, 'a', 'mx')).toBe(false);
    const best = bestAttackFrom(G, 'a', 'mx');
    expect(best.cell).toBe(at(G, 2, 0));
    expect(best.breakdown.total).toBe(computeDamage(withUnitAt(G, 'a', at(G, 2, 0)), 'a', 'mx'));
  });

  it('prefiere más daño y, si empata, menos pasos', () => {
    // El enemigo en (2,1) se alcanza desde (1,1), (2,0) o (3,1); (2,0), en lo alto de una rampa, da +1 de altura
    const G = makeState({
      width: 4, height: 2,
      units: [['a', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 2, 1]],
      overrides: { '1,0': { terrain: 'rampa' }, '2,0': { terrain: 'rampa', elevation: 1 } },
    });
    expect(bestAttackFrom(G, 'a', 'mx').cell).toBe(at(G, 2, 0));
  });

  it('a igual daño, gana la casilla con menos pasos aunque tenga mayor índice', () => {
    // Enemigo en (1,1); desde (1,3): (1,2) está a 1 paso, (0,1) y (2,1) a 3 pasos
    const G = makeState({ width: 3, height: 4, units: [['a', 'infanteriaUs', '1', 1, 3], ['mx', 'cadete', '0', 1, 1]] });
    expect(bestAttackFrom(G, 'a', 'mx').cell).toBe(at(G, 1, 2));
  });

  it('no hay pronóstico si no llega, si ya se movió, si es artillería o si ya está a tiro', () => {
    const far = makeState({ width: 8, height: 1, units: [['a', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 7, 0]] });
    expect(bestAttackFrom(far, 'a', 'mx')).toBeNull();

    const moved = makeState({ width: 5, height: 1, units: [['a', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 3, 0]] });
    moved.units.a.hasMoved = true;
    expect(bestAttackFrom(moved, 'a', 'mx')).toBeNull();

    const art = makeState({ width: 8, height: 1, units: [['art', 'artilleria', '0', 0, 0], ['us', 'infanteriaUs', '1', 6, 0]] });
    expect(bestAttackFrom(art, 'art', 'us')).toBeNull();

    const inRange = makeState({ width: 2, height: 1, units: [['a', 'infanteriaUs', '1', 0, 0], ['mx', 'cadete', '0', 1, 0]] });
    expect(bestAttackFrom(inRange, 'a', 'mx')).toBeNull();
  });
});
