// src/content/tutorial.js
// Consejos del tutorial de las primeras rondas (spec tutorial). Solo explican reglas del juego.
// `completesOn`: evento que completa el consejo (ver src/board/tutorial.js), o null si no hay ninguno.
// `acknowledge`: informativo, muestra «Entendido» y también se completa con él. El orden de la lista
// es el orden en que se muestran. `textTouch`: versión para jugar con el dedo (spec juego-en-movil), sin clic,
// cursor ni teclas; si falta, el texto vale para los dos.
export const TUTORIAL_TIPS = [
  {
    id: 'seleccionar', sides: ['0', '1'], completesOn: 'seleccionar',
    text: 'Haz clic en una de tus unidades para seleccionarla.',
    textTouch: 'Toca una de tus unidades para seleccionarla.',
  },
  {
    id: 'mover', sides: ['0', '1'], completesOn: 'mover',
    text: 'Las casillas azules muestran a dónde puede moverse. Haz clic en una para moverla.',
    textTouch: 'Las casillas azules muestran a dónde puede moverse. Toca una para marcarla y otra vez para moverla.',
  },
  {
    id: 'actuar', sides: ['0', '1'], completesOn: 'actuar',
    text: 'Los enemigos marcados en rojo están a tiro: pasa el cursor para ver el daño y haz clic para atacar. '
      + 'Si no hay ninguno, usa «Esperar».',
    textTouch: 'Los enemigos marcados en rojo están a tiro: toca uno para ver el daño y otra vez para atacar. '
      + 'Si no hay ninguno, usa «Esperar».',
  },
  {
    id: 'finTurno', sides: ['0', '1'], completesOn: 'finTurno',
    text: 'Cuando termines con tus unidades, pulsa «Fin de turno».',
  },
  {
    id: 'escalas', sides: ['1'], completesOn: null, acknowledge: true,
    text: 'La unidad de asalto con escalas puede subir al muro. Donde sube, deja una escala que el resto de tus tropas puede usar.',
  },
  {
    id: 'pronostico', sides: ['1'], completesOn: 'pronosticoTrasMover', acknowledge: true,
    text: 'Con una unidad seleccionada, pasa el cursor sobre un enemigo fuera de tiro: verás el daño desde la mejor casilla a la que puede moverse.',
    textTouch: 'Con una unidad seleccionada, toca un enemigo fuera de tiro: verás el daño desde la mejor casilla a la que puede moverse.',
  },
  {
    id: 'objetivoEeuu', sides: ['1'], completesOn: null, acknowledge: true,
    text: 'Ganas si ocupas el Caballero Alto (★) o eliminas a los defensores antes de que termine la ronda 12.',
  },
  {
    id: 'cobertura', sides: ['0'], completesOn: null, acknowledge: true,
    text: 'El castillo y el bosque restan 1 al daño que reciben tus tropas, y atacar desde más alto suma 1.',
  },
  {
    id: 'artilleria', sides: ['0'], completesOn: 'seleccionarArtilleria',
    text: 'Selecciona una artillería: dispara lejos, pero no a quemarropa ni después de moverse.',
  },
  {
    id: 'objetivoMexico', sides: ['0'], completesOn: null, acknowledge: true,
    text: 'Ganas si resistes hasta el final de la ronda 12: EEUU necesita ocupar el Caballero Alto (★).',
  },
];

// El tutorial acompaña las primeras rondas; desde la siguiente ya no se muestra
export const TUTORIAL_LAST_ROUND = 3;
