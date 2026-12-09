// src/game/maps/chapultepec.js
// El cerro de Chapultepec, 13 de septiembre de 1847.
// La fila 0 es la cima (el Castillo); la última fila es el pie del cerro, por donde llega EEUU.

// Leyenda: c = castillo, # = muro, = = rampa, b = bosque, . = planicie, r = peñasco.
// Rampa principal (zigzag hasta la puerta) y rampa del flanco este (x = 9, hasta el pie de los muros).
// El bosque junto a la puerta da cobertura a quien la asalta
const TERRAIN_ROWS = [
  'rcccccccccrr',
  'rcccccccccrr',
  'rcccccccccrr',
  'r####==###rr',
  'rb..b==b.bbr',
  'bb..b==b.=br',
  'b....==..=br',
  'bb.==..b.=b.',
  'b..==..bb=..',
  '.b.==...b=..',
  '..b.==..b=..',
  '....==...=..',
  '..b..==..b..',
  '......==....',
  '............',
  '............',
];

// Altura de cada casilla (0-4). Cada franja sube un nivel; entre franjas hay acantilado y solo se cruza
// por las rampas (o por los muros, con escalas)
const ELEVATION_ROWS = [
  '444444444444',
  '444444444444',
  '444444444444',
  '444444444444',
  '333333333333',
  '333333333333',
  '222222222222',
  '222222222222',
  '111111111111',
  '111111111111',
  '111111111111',
  '000000000000',
  '000000000000',
  '000000000000',
  '000000000000',
  '000000000000',
];

const TERRAIN_BY_CHAR = { c: 'castillo', '#': 'muro', '=': 'rampa', b: 'bosque', '.': 'planicie', r: 'penasco' };

export const CHAPULTEPEC_MAP = {
  width: TERRAIN_ROWS[0].length,
  height: TERRAIN_ROWS.length,
  terrain: TERRAIN_ROWS.join('').split('').map(char => TERRAIN_BY_CHAR[char]),
  elevation: ELEVATION_ROWS.join('').split('').map(Number),
  // El Caballero Alto: si una unidad de EEUU lo ocupa, el Castillo cae
  objectives: [[5, 1], [6, 1]],
  maxRounds: 12,
  // [id, tipo, jugador, x, y]
  units: [
    ['mex_art_1', 'artilleria',   '0', 4, 1],
    ['mex_art_2', 'artilleria',   '0', 7, 1],
    ['mex_cad_1', 'cadete',       '0', 4, 2],
    ['mex_cad_2', 'cadete',       '0', 5, 2],
    ['mex_cad_3', 'cadete',       '0', 7, 2],
    ['mex_lin_1', 'infanteriaMx', '0', 4, 4],
    ['mex_lin_2', 'infanteriaMx', '0', 7, 4],
    ['mex_lin_3', 'infanteriaMx', '0', 2, 6],

    ['usa_inf_1', 'infanteriaUs', '1', 2, 14],
    ['usa_inf_2', 'infanteriaUs', '1', 4, 14],
    ['usa_inf_3', 'infanteriaUs', '1', 7, 14],
    ['usa_inf_4', 'infanteriaUs', '1', 9, 14],
    ['usa_inf_5', 'infanteriaUs', '1', 5, 15],
    ['usa_tir_1', 'tirador',      '1', 3, 15],
    ['usa_tir_2', 'tirador',      '1', 6, 15],
    ['usa_tir_3', 'tirador',      '1', 8, 15],
    ['usa_esc_1', 'escalador',    '1', 1, 13],
    ['usa_esc_2', 'escalador',    '1', 6, 13],
    ['usa_esc_3', 'escalador',    '1', 10, 13],
  ],
};
