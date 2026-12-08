// src/game/units.js
// Plantillas de unidades. Los valores de balance viven aquí, no en el estado del juego.
// minRange: distancia mínima de ataque. heavy: no puede atacar si se movió este turno.
// climbsWalls: puede subir a los muros y deja una escala que su bando puede usar.

export const UNIT_TYPES = {
  cadete:       { name: 'Cadete',              short: 'Cadete',    hp: 10, attack: 3, defense: 4, movement: 2, range: 1 },
  infanteriaMx: { name: 'Infantería de línea', short: 'Línea',     hp: 15, attack: 4, defense: 2, movement: 3, range: 1 },
  artilleria:   { name: 'Artillería',          short: 'Artillería', hp: 8, attack: 6, defense: 1, movement: 1, range: 4, minRange: 2, heavy: true },
  infanteriaUs: { name: 'Infantería US',       short: 'Infantería', hp: 15, attack: 4, defense: 2, movement: 3, range: 1 },
  tirador:      { name: 'Tirador',             short: 'Tirador',   hp: 8,  attack: 5, defense: 1, movement: 2, range: 3 },
  escalador:    { name: 'Asalto con escalas',  short: 'Escalas',   hp: 12, attack: 3, defense: 2, movement: 3, range: 1, climbsWalls: true },
};

export const createUnit = (id, type, player, position) => {
  const base = UNIT_TYPES[type];
  return {
    id,
    type,
    player,
    position,
    minRange: 1,
    heavy: false,
    climbsWalls: false,
    ...base,
    maxHp: base.hp,
    hasMoved: false,
    hasActed: false,
  };
};
