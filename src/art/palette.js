// src/art/palette.js
// Paleta única del juego (ver docs/ART_DIRECTION.md). Todo color de arte sale de aquí.
// Tierra seca del Valle de México en septiembre, piedra volcánica y azul de paño militar.

export const PALETTE = {
  // Contorno y luz
  outline: '#1b1626',
  shadow: '#000000',

  // Piel y pelo
  skin: '#d9a066',
  skinShade: '#a86d3f',
  skinDark: '#b07a4a',
  skinDarkShade: '#7d5130',
  hair: '#3b2a20',
  hairGray: '#8a8580',

  // Paño y uniformes
  navy: '#26325f', // paño azul turquí (ambos ejércitos)
  navyShade: '#161d3d',
  scarlet: '#b8282e', // vivos y cuellos de México
  crimson: '#8c1c2a', // artillería mexicana
  linen: '#dcd5c1', // pantalón de lienzo blanco (México, verano)
  linenShade: '#a39c88',
  skyBlue: '#8fa9c9', // pantalón celeste de kersey (EEUU)
  skyBlueShade: '#647e9e',
  riflesGreen: '#2f4a3a', // Fusileros (EEUU)
  riflesGreenShade: '#1d2f25',
  gold: '#e0b54a', // galón y vivos amarillos
  brass: '#c9a13b',
  brassShade: '#8a6a22',
  white: '#ecebe4', // correajes blanqueados
  black: '#24202a', // chacó, botas, cartuchera
  blackShade: '#141118',

  // Armas y equipo
  wood: '#7a4e2a',
  woodShade: '#523218',
  steel: '#9aa3ad',
  steelShade: '#5c636c',
  bronze: '#c08f3e', // cañón de bronce
  bronzeShade: '#7a5320',

  // Bandos (aros de la base, barras de vida, banners)
  mexico: '#3fae6a',
  mexicoDark: '#006847',
  usa: '#e07a2f',
  usaDark: '#3c3b6e',

  // Terreno
  grass: '#6b8f3a',
  forest: '#3d6b2c',
  pine: '#24461c',
  pineShade: '#14260f',
  ramp: '#a08560',
  castleStone: '#9a8f80',
  wallStone: '#6a625a',
  rock: '#5c534a',
  objective: '#b8a274',

  // Efectos de combate (animaciones del tablero)
  muzzleFlash: '#fff4b0', // fogonazo de mosquete y cañón
  muzzleFlashCore: '#ffffff',
  smoke: '#c9c4b8', // humo de pólvora negra
  smokeShade: '#8f8a80',
  damage: '#ff5a4a', // número flotante de daño
  hitFlash: '#ffffff', // destello del objetivo al recibir el golpe
};

export const hex = (color) => Number.parseInt(color.slice(1), 16);
