// src/audio/melodies.js
// Temas musicales en texto, como los sprites: cada token es una nota `<nombre><octava>/<figura>`
// (C5/8 = do5 corchea; F#4/4. = fa#4 negra con puntillo), `R/<figura>` un silencio y `x/<figura>`
// un golpe de percusión. Las figuras se cuentan en negras: /1 = 4, /2 = 2, /4 = 1, /8 = 0,5, /16 = 0,25.
// Los temas de batalla y de final son composiciones originales "al estilo de" (marcha orquestal; vals de
// guitarra y cuerdas). La única pieza histórica es la del título, la Marcha de Zacatecas (dominio público).

const PITCH_CLASS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// { midi | null, beats, kind: 'note' | 'rest' | 'hit' }
export const parseToken = (token) => {
  const match = /^([A-G][#b]?\d|R|x)\/(1|2|4|8|16)(\.?)$/.exec(token);
  if (!match) throw new Error(`Nota inválida: ${token}`);
  const [, name, figure, dot] = match;
  const beats = (4 / Number(figure)) * (dot ? 1.5 : 1);
  if (name === 'R') return { midi: null, beats, kind: 'rest' };
  if (name === 'x') return { midi: null, beats, kind: 'hit' };
  const accidental = name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0;
  const octave = Number(name.at(-1));
  return { midi: 12 * (octave + 1) + PITCH_CLASS[name[0]] + accidental, beats, kind: 'note' };
};

// Texto → notas; `|` separa compases y se ignora
export const parseMelody = (text) => text.split(/\s+/).filter(t => t && t !== '|').map(parseToken);

export const totalBeats = (notes) => notes.reduce((sum, note) => sum + note.beats, 0);

export const midiToFrequency = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Temas de fondo (en bucle) y de final (una vez). `beatsPerBar` en negras. Cada voz usa el instrumento
// de music.js con su nombre sin el número final (cuerdas1, cuerdas2 y cuerdas3 son tres voces de cuerdas).
// Estilo de RPG táctico orquestal: melodía en metales o violín sobre un colchón de cuerdas.
export const THEMES = {
  // Marcha en re menor: metales, cuerdas, bajo, tambor militar y timbales
  eeuu: {
    tempo: 100,
    beatsPerBar: 4,
    voices: {
      metal: `
        D5/4. A4/8 D5/4 F5/4 | E5/8 F5/8 D5/4 Bb4/2 | C5/4. F5/8 A5/4 G5/8 F5/8 | E5/2 C5/2 |
        D5/4. A4/8 D5/4 F5/4 | G5/4. F5/8 E5/8 D5/8 Bb4/4 | A4/4 C#5/4 E5/4 G5/4 | A5/2. R/4`,
      cuerdas1: 'A4/1 | Bb4/1 | A4/1 | G4/1 | A4/1 | Bb4/1 | A4/1 | A4/1',
      cuerdas2: 'F4/1 | F4/1 | F4/1 | E4/1 | F4/1 | G4/1 | E4/1 | E4/1',
      cuerdas3: 'D4/1 | D4/1 | C4/1 | C4/1 | D4/1 | D4/1 | C#4/1 | C#4/1',
      bajo: 'D2/2 A2/2 | Bb1/2 F2/2 | F2/2 C3/2 | C2/2 G2/2 | D2/2 A2/2 | G2/2 D3/2 | A1/2 E2/2 | A1/2 A1/2',
      tambor: Array(8).fill('x/8 x/16 x/16 x/8 x/8 x/8 x/16 x/16 x/4').join(' | '),
      timbal: [
        'D2/4 R/4 A1/4 R/4', 'Bb1/4 R/4 F2/4 R/4', 'F2/4 R/4 C2/4 R/4', 'C2/4 R/4 G1/4 R/4',
        'D2/4 R/4 A1/4 R/4', 'G1/4 R/4 D2/4 R/4', 'A1/4 R/4 E2/4 R/4', 'A1/8 A1/8 A1/8 A1/8 A1/4 R/4',
      ].join(' | '),
    },
  },
  // Vals lento en la menor: guitarra punteada, violín y cuerdas
  mexico: {
    tempo: 84,
    beatsPerBar: 3,
    voices: {
      guitarra: [
        'A3/8 E4/8 A4/8 C5/8 A4/8 E4/8', 'A3/8 E4/8 A4/8 C5/8 A4/8 E4/8',
        'D4/8 A4/8 D5/8 F5/8 D5/8 A4/8', 'E3/8 B3/8 E4/8 G#4/8 E4/8 B3/8',
        'A3/8 E4/8 A4/8 C5/8 A4/8 E4/8', 'F3/8 C4/8 F4/8 A4/8 F4/8 C4/8',
        'E3/8 B3/8 E4/8 G#4/8 E4/8 B3/8', 'A3/8 E4/8 A4/8 C5/8 A4/8 E4/8',
      ].join(' | '),
      violin: `
        E5/4 C5/8 D5/8 E5/4 | A5/2 G5/4 | F5/4 E5/8 D5/8 F5/4 | E5/2. |
        C5/4 B4/8 C5/8 E5/4 | A5/4 G5/8 F5/8 E5/4 | D5/4 B4/4 G#4/4 | A4/2.`,
      cuerdas1: 'E4/2. | E4/2. | F4/2. | E4/2. | E4/2. | F4/2. | E4/2. | E4/2.',
      cuerdas2: 'C4/2. | C4/2. | D4/2. | B3/2. | C4/2. | C4/2. | G#3/2. | C4/2.',
      cuerdas3: 'A3/2. | A3/2. | A3/2. | G#3/2. | A3/2. | A3/2. | B3/2. | A3/2.',
      bajo: 'A1/2. | A1/2. | D2/2. | E2/2. | A1/2. | F1/2. | E2/2. | A1/2.',
    },
  },
  // Fanfarria en re mayor
  victoria: {
    tempo: 100,
    beatsPerBar: 4,
    voices: {
      metal: 'D5/8 D5/8 D5/8 A5/4. F#5/8 A5/8 D6/1',
      cuerdas1: 'A4/2. F#4/2 A4/1',
      cuerdas2: 'F#4/2. D4/2 F#4/1',
      cuerdas3: 'D4/2. A3/2 D4/1',
      bajo: 'D2/2. A1/2 D2/1',
      timbal: 'D2/16 D2/16 D2/16 D2/16 D2/16 D2/16 D2/16 D2/16 A1/4 D2/4 R/2 D2/4',
    },
  },
  // Lamento en la menor
  derrota: {
    tempo: 56,
    beatsPerBar: 4,
    voices: {
      violin: 'E5/4 D5/4 C5/4 B4/4 A4/1',
      cuerdas1: 'C4/2 B3/2 A3/1',
      cuerdas2: 'A3/2 G#3/2 E3/1',
      bajo: 'A1/2 E1/2 A1/1',
    },
  },
};

// Música del título: arreglo de la Marcha de Zacatecas (c. 1891–1892, dominio público; autoría y fecha
// por verificar), transcrito de la reducción para piano de National Music Co., Chicago, 1904 (IMSLP #664750).
// Es una reducción: introducción de trompetas y primera sección (32 compases); sin el trío ni los clarines.
// Cada compás de 2/4 lleva un acorde (C, G, F o Dm) para las cuerdas a contratiempo y el bajo de marcha.
const ZACATECAS = {
  intro: [
    'G4/4 G4/16 E4/16 G4/16 C5/16', 'G4/4 G4/16 E4/16 G4/16 C5/16',
    'G4/16 E4/16 G4/16 C5/16 G4/16 E4/16 G4/16 C5/16', 'G4/8 G4/16 G4/16 G4/8 G4/8',
    'G4/8 G#4/8 A4/8 B4/8', 'C5/8 R/8 R/4', 'R/8 G4/8 A4/8 B4/8',
  ],
  marcha: [
    'C5/8 R/8 R/8 B4/8', 'A4/8 R/8 R/8 E4/8', 'R/8 G5/16 G5/16 G5/8 G5/8', 'G5/8 G4/8 A4/8 B4/8',
    'C5/8 R/8 R/8 B4/8', 'A4/8 R/8 R/8 E4/8', 'R/8 F5/16 F5/16 F5/8 F5/8', 'F5/8 G4/8 G4/8 G#4/8',
    'A4/8 R/8 R/8 G#4/8', 'B4/8 R/8 R/8 Bb4/8', 'R/8 G5/16 G5/16 G5/8 G5/8', 'F5/8 G4/8 G4/8 G#4/8',
    'A4/8 R/8 R/8 C5/8', 'C5/8 R/8 R/8 A4/8', 'R/8 G5/16 G5/16 G5/8 G5/8', 'G5/8 G4/8 A4/8 B4/8',
    'C5/8 R/8 R/8 B4/8', 'A4/8 R/8 R/8 E4/8', 'R/8 G5/16 G5/16 G5/8 G5/8', 'G5/8 G4/8 A4/8 B4/8',
    'C5/8 R/8 R/8 B4/8', 'A4/8 R/8 R/8 E4/8', 'R/8 A5/16 A5/16 A5/8 A5/8', 'A5/8 B4/16 A4/16 G#4/8 A4/8',
    'D6/2', 'B5/4 G5/4', 'G5/2', 'G4/8 A4/16 G4/16 F#4/8 G4/8', 'F5/2', 'E5/4 D5/4', 'C5/2', 'C5/8 R/8 R/4',
  ],
  // Un acorde por compás: introducción y marcha
  acordes: 'C C C G G C G ' +
    'C C C G C C G G F G G G F C C G C C C G C C F F Dm G C G F G C C',
};
// Acorde → [nota alta, nota baja] de las cuerdas, [fundamental, quinta] del bajo
const ACORDE = {
  C: { cuerdas: ['G4', 'E4'], bajo: ['C3', 'G2'] },
  G: { cuerdas: ['F4', 'D4'], bajo: ['G2', 'D3'] },
  F: { cuerdas: ['A4', 'F4'], bajo: ['F2', 'C3'] },
  Dm: { cuerdas: ['A4', 'F4'], bajo: ['D3', 'A2'] },
};
const acordes = ZACATECAS.acordes.trim().split(/\s+/);
const porCompas = (fn) => acordes.map((acorde, i) => fn(ACORDE[acorde], i < ZACATECAS.intro.length)).join(' | ');

THEMES.titulo = {
  tempo: 112,
  beatsPerBar: 2,
  voices: {
    metal: [...ZACATECAS.intro, ...ZACATECAS.marcha].join(' | '),
    // En la introducción las cuerdas sostienen; en la marcha, acordes a contratiempo
    cuerdas1: porCompas(({ cuerdas }, intro) => (intro ? `${cuerdas[0]}/2` : `R/8 ${cuerdas[0]}/8 R/8 ${cuerdas[0]}/8`)),
    cuerdas2: porCompas(({ cuerdas }, intro) => (intro ? `${cuerdas[1]}/2` : `R/8 ${cuerdas[1]}/8 R/8 ${cuerdas[1]}/8`)),
    bajo: porCompas(({ bajo }) => `${bajo[0]}/8 R/8 ${bajo[1]}/8 R/8`),
    tambor: porCompas((_, intro) => (intro ? 'x/16 x/16 x/16 x/16 x/8 R/8' : 'x/8 x/16 x/16 x/8 x/8')),
  },
};

// Temas que suenan en bucle de fondo: el del título y uno por bando
export const MENU_THEME = 'titulo';
export const SIDE_THEME = { '0': 'mexico', '1': 'eeuu' };
