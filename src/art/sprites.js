// src/art/sprites.js
// Pixel art de unidades definido como datos: capas de texto que se componen y se colorean por unidad.
// Cada carácter es un "rol" (abrigo, vivos, piel...) y cada tipo de unidad asigna un color de la paleta a cada rol.
// Así un uniforme nuevo es una tabla de colores, no un dibujo nuevo. Ver docs/ART_DIRECTION.md.

import { PALETTE } from './palette.js';

// Roles comunes. '.' es transparente.
//  o contorno   s/S piel/sombra   r pelo        c/C abrigo/sombra   f vivos (cuello, puños)
//  t/T pantalón b/B negro (chacó, botas)        h/H tocado          m/M latón       w correaje blanco
//  g/G madera   k/K acero         n/N bronce    p penacho     e ojos

// ---------- Figuras del mapa: 16 × 24, se dibujan a escala 2 ----------

export const FIGURE_SIZE = { width: 16, height: 24 };

const FIGURE_BODY = [
  '................',
  '................',
  '................',
  '................',
  '......orrro.....',
  '.....osssSso....',
  '.....oseseSo....',
  '.....osssSso....',
  '......oSSSo.....',
  '....offfffffo...',
  '...occwcccwcCo..',
  '..occcwmcwmcCCo.',
  '..osccmwcwmcCso.',
  '..osocccwccCoso.',
  '...o.occwcCCo...',
  '.....owwwwwwo...',
  '.....otttTTTo...',
  '.....ottTtTTo...',
  '.....ottToTTo...',
  '.....ottToTTo...',
  '.....otTToTTo...',
  '.....obbBobBo...',
  '....obbBBobBBo..',
  '................',
];

// Mosquete al hombro (lado derecho del espectador)
const FIGURE_MUSKET = [
  '.............k..',
  '.............k..',
  '.............k..',
  '............okk.',
  '............ogk.',
  '............ogo.',
  '............ogo.',
  '............ogo.',
  '............ogo.',
  '............oGo.',
  '............oGo.',
  '............oGo.',
  '............ogo.',
  '............ogo.',
  '............oGo.',
  '...........ogGo.',
  '...........oGGo.',
  '............oo..',
];

// Rifle más corto, sin bayoneta, con cañón de acero oscuro
const FIGURE_RIFLE = [
  '................',
  '................',
  '................',
  '................',
  '.............o..',
  '............oKo.',
  '............oKo.',
  '............oko.',
  '............ogo.',
  '............ogo.',
  '............oGo.',
  '............ogo.',
  '............ogo.',
  '............oGo.',
  '...........ogGo.',
  '...........oGGo.',
  '............oo..',
];

// Atacador de artillería (lanada) a la izquierda y cañón de bronce delante
const FIGURE_RAMMER = [
  '.g..............',
  'ogo.............',
  'ogo.............',
  'ogo.............',
  'ogo.............',
  'oGo.............',
  'ogo.............',
  'ogo.............',
  'ogo.............',
  'oGo.............',
  'ogo.............',
  'ogo.............',
  'oGo.............',
  'ogo.............',
  '.o..............',
];

const FIGURE_CANNON = [
  '..ooooooooo.....',
  '.onnnnnnnnnoo...',
  'onnnnnnnnnnNNo..',
  '.oNNNNNNNNNoo...',
  '...oggoggo......',
  '..ogoGooGgo.....',
  '..oGGo..oGGo....',
  '...oo....oo.....',
];

// Escala de asalto cargada en diagonal
const FIGURE_LADDER = [
  '..............og',
  '.............ogo',
  '............og..',
  '...........ogGo.',
  '..........og.og.',
  '.........ogGGog.',
  '........og.og...',
  '.......ogGGog...',
  '......og.og.....',
  '.....ogGGog.....',
  '....og.og.......',
  '...ogGGog.......',
  '..og.og.........',
  '.ogGGog.........',
  'og.og...........',
  'o.og............',
  '..o.............',
];

// Tocados: se dibujan encima de la cabeza (filas 0-5)
const HAT_SHAKO = [
  '......ooooo.....',
  '......obbbo.....',
  '.....obbmbbo....',
  '.....obbmbbo....',
  '....ohhhhhhho...',
  '.....oooooo.....',
];

const HAT_SHAKO_POMPON = [
  '.......opo......',
  '......obpbo.....',
  '.....obbmbbo....',
  '.....obbmbbo....',
  '....ohhhhhhho...',
  '.....oooooo.....',
];

const HAT_SHAKO_PLUME = [
  '........op......',
  '.......opp......',
  '.....obppbo.....',
  '.....obbmbbo....',
  '....ohhhhhhho...',
  '.....oooooo.....',
];

const HAT_FORAGE_CAP = [
  '................',
  '................',
  '.....ooooooo....',
  '....occcccCCo...',
  '.....offfffo....',
  '....obbbbo......',
];

const HAT_SLOUCH = [
  '................',
  '................',
  '......ooooo.....',
  '.....ohhhhHo....',
  '..oohhhfffHHoo..',
  '..oHHHHHHHHHHo..',
];

const HAT_BANDANA = [
  '................',
  '................',
  '................',
  '......ooooo.....',
  '.....offfffo....',
  '.....ofoooffo...',
];

// ---------- Retratos: 32 × 32, se dibujan a escala 3 en el panel ----------

export const PORTRAIT_SIZE = { width: 32, height: 32 };

const PORTRAIT_BUST = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '...........oooooooooo...........',
  '..........orrrrrrrrrro..........',
  '.........orrssssssssrro.........',
  '.........orsssssssssSro.........',
  '.........osssssssssssSo.........',
  '........osssooossooossSo........',
  '........ossseessseesssSo........',
  '........osssssssssssssSo........',
  '.........ossssssSsssssSo........',
  '.........ossssssSSsssSo.........',
  '.........osssssSSSSssSo.........',
  '..........osssssssssSo..........',
  '..........ossoooooosSo..........',
  '...........osssssssSo...........',
  '............oSSSSSSo............',
  '.............oSSSSo.............',
  '.........ooofffffffffooo........',
  '......ooocccffffffffffccooo.....',
  '....occcccccwccmccmcwcccCCCCo...',
  '...occccccccwwcccccwwccccCCCCo..',
  '..offfccccccccwmccmwcccccCCfffo.',
  '..offfccccccccmwccwmcccccCCfffo.',
  '..occccccccccccwmmwcccccccCCCCo.',
  '..occccccccccccmwwmccccccccCCCo.',
];

// Bigotes y barbas
const FACE_MOUSTACHE = [
  ...Array(18).fill('................................'),
  '..........orrrrorrrrr...........',
];

const FACE_BEARD = [
  ...Array(16).fill('................................'),
  '.........orr..........rro.......',
  '.........orrr........rrro.......',
  '..........orrrrorrrrrrro........',
  '..........orrrrrrrrrrro.........',
  '...........orrrrrrrrro..........',
  '............orrrrrrro...........',
];

const FACE_SIDEBURNS = [
  ...Array(12).fill('................................'),
  '.........or..........ro.........',
  '.........or..........ro.........',
  '.........orr.........rro........',
  '.........orr.........rro........',
  '..........orr.......rro.........',
];

const PORTRAIT_SHAKO = [
  '...........oooooooooo...........',
  '..........obbbbbbbbbbo..........',
  '..........obbbbmmbbbBo..........',
  '..........obbbmmmmbbBo..........',
  '..........obbbbmmbbbBo..........',
  '..........obbbbbbbbbBo..........',
  '.........obbbbbbbbbbbBo.........',
  '.........ohhhhhhhhhhhHo.........',
  '........ohhhhhhhhhhhhhHo........',
  '.........oooooooooooooo.........',
];

const PORTRAIT_SHAKO_POMPON = [
  '..............oppo..............',
  '.............oppppo.............',
  '..........ooooppoooo............',
  '..........obbbbmmbbbBo..........',
  '..........obbbmmmmbbBo..........',
  '..........obbbbmmbbbBo..........',
  '.........obbbbbbbbbbbBo.........',
  '.........ohhhhhhhhhhhHo.........',
  '........ohhhhhhhhhhhhhHo........',
  '.........oooooooooooooo.........',
];

const PORTRAIT_SHAKO_PLUME = [
  '...............opp..............',
  '..............opppo.............',
  '.............oppppo.............',
  '..........oooppppoooo...........',
  '..........obbbpmmbbbBo..........',
  '..........obbbmmmmbbBo..........',
  '.........obbbbbmmbbbbBo.........',
  '.........ohhhhhhhhhhhHo.........',
  '........ohhhhhhhhhhhhhHo........',
  '.........oooooooooooooo.........',
];

const PORTRAIT_FORAGE_CAP = [
  '................................',
  '................................',
  '................................',
  '..........oooooooooooo..........',
  '.........occcccccccccCCo........',
  '........occcccccccccccCCo.......',
  '........occcccccccccccCCCo......',
  '.........offffffffffffo.........',
  '........obbbbbbbbo..............',
  '.........oooooooo...............',
];

const PORTRAIT_SLOUCH = [
  '................................',
  '................................',
  '................................',
  '...........oooooooooo...........',
  '..........ohhhhhhhhhHo..........',
  '..........ohhhhhhhhhHHo.........',
  '.........ohhhhhhhhhhhHo.........',
  '.........offffffffffffo.........',
  '....oooohhhhhhhhhhhhhhhhoooo....',
  '...oHHHHHHHHHHHHHHHHHHHHHHHHo...',
  '....oooooooooooooooooooooooo....',
];

const PORTRAIT_BANDANA = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '...........oooooooooo...........',
  '..........offffffffffo..........',
  '.........offffffffffffo.........',
  '.........ofoooooooooofffo.......',
  '......................offo......',
  '.......................oo.......',
];

// ---------- Uniformes: rol → color de la paleta ----------

const BASE_ROLES = {
  o: 'outline', e: 'outline', s: 'skin', S: 'skinShade', r: 'hair',
  b: 'black', B: 'blackShade', m: 'brass', M: 'brassShade', w: 'white',
  g: 'wood', G: 'woodShade', k: 'steel', K: 'steelShade',
};

const MEXICO = {
  ...BASE_ROLES, c: 'navy', C: 'navyShade', f: 'scarlet', t: 'linen', T: 'linenShade', h: 'black', H: 'blackShade',
};
const USA = {
  ...BASE_ROLES, c: 'navy', C: 'navyShade', f: 'skyBlue', t: 'skyBlue', T: 'skyBlueShade', h: 'navy', H: 'navyShade',
};

// Cada tipo de unidad: colores, capas de la figura y capas del retrato
export const UNIT_ART = {
  cadete: {
    roles: { ...MEXICO, p: 'scarlet', m: 'gold' },
    figure: [FIGURE_BODY, HAT_SHAKO, FIGURE_MUSKET],
    portrait: [PORTRAIT_BUST, PORTRAIT_SHAKO],
  },
  infanteriaMx: {
    roles: { ...MEXICO, p: 'scarlet', s: 'skinDark', S: 'skinDarkShade' },
    figure: [FIGURE_BODY, HAT_SHAKO_POMPON, FIGURE_MUSKET],
    portrait: [PORTRAIT_BUST, FACE_MOUSTACHE, PORTRAIT_SHAKO_POMPON],
  },
  artilleria: {
    roles: { ...MEXICO, f: 'crimson', t: 'navy', T: 'navyShade', p: 'crimson', n: 'bronze', N: 'bronzeShade', r: 'hairGray' },
    figure: [FIGURE_BODY, HAT_SHAKO_PLUME, FIGURE_RAMMER, { layer: FIGURE_CANNON, y: 16 }],
    portrait: [PORTRAIT_BUST, FACE_BEARD, PORTRAIT_SHAKO_PLUME],
  },
  infanteriaUs: {
    roles: { ...USA },
    figure: [FIGURE_BODY, HAT_FORAGE_CAP, FIGURE_MUSKET],
    portrait: [PORTRAIT_BUST, FACE_SIDEBURNS, PORTRAIT_FORAGE_CAP],
  },
  tirador: {
    roles: { ...USA, c: 'riflesGreen', C: 'riflesGreenShade', f: 'gold', h: 'black', H: 'blackShade', w: 'black' },
    figure: [FIGURE_BODY, HAT_SLOUCH, FIGURE_RIFLE],
    portrait: [PORTRAIT_BUST, FACE_MOUSTACHE, PORTRAIT_SLOUCH],
  },
  escalador: {
    roles: { ...USA, f: 'scarlet', s: 'skin', S: 'skinShade', r: 'hair' },
    figure: [FIGURE_BODY, HAT_BANDANA, { layer: FIGURE_LADDER, y: 4 }],
    portrait: [PORTRAIT_BUST, FACE_BEARD, PORTRAIT_BANDANA],
  },
};

// Compone las capas en una matriz de colores hex (o null para transparente)
export const composeSprite = (layers, roles, { width, height }) => {
  const pixels = Array.from({ length: height }, () => Array(width).fill(null));
  for (const entry of layers) {
    const { layer, x: ox = 0, y: oy = 0 } = Array.isArray(entry) ? { layer: entry } : entry;
    layer.forEach((row, y) => {
      [...row].forEach((char, x) => {
        if (char === '.') return;
        const py = y + oy;
        const px = x + ox;
        if (py < 0 || py >= height || px < 0 || px >= width) return;
        const color = PALETTE[roles[char]];
        if (!color) throw new Error(`Rol "${char}" sin color en la paleta`);
        pixels[py][px] = color;
      });
    });
  }
  return pixels;
};

export const unitFigure = (type) => composeSprite(UNIT_ART[type].figure, UNIT_ART[type].roles, FIGURE_SIZE);
export const unitPortrait = (type) => composeSprite(UNIT_ART[type].portrait, UNIT_ART[type].roles, PORTRAIT_SIZE);

// Para las pruebas: todas las capas usadas, con su nombre
export const ALL_LAYERS = {
  FIGURE_BODY, FIGURE_MUSKET, FIGURE_RIFLE, FIGURE_RAMMER, FIGURE_CANNON, FIGURE_LADDER,
  HAT_SHAKO, HAT_SHAKO_POMPON, HAT_SHAKO_PLUME, HAT_FORAGE_CAP, HAT_SLOUCH, HAT_BANDANA,
  PORTRAIT_BUST, FACE_MOUSTACHE, FACE_BEARD, FACE_SIDEBURNS,
  PORTRAIT_SHAKO, PORTRAIT_SHAKO_POMPON, PORTRAIT_SHAKO_PLUME, PORTRAIT_FORAGE_CAP, PORTRAIT_SLOUCH, PORTRAIT_BANDANA,
};
