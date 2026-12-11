// src/content/historia.js
// Textos narrativos del nivel demo. Antes de publicar, conviene revisarlos con un historiador.

export const BRIEFING = {
  title: 'El asalto a Chapultepec',
  date: '13 de septiembre de 1847 · Ciudad de México',
  intro: [
    'Durante todo el 12 de septiembre la artillería estadounidense bombardeó el Castillo de Chapultepec. '
      + 'Al amanecer del 13, las columnas del general Winfield Scott se lanzan al asalto del cerro.',
    'Arriba resiste el general Nicolás Bravo con menos de mil hombres, entre ellos los cadetes del Colegio Militar, '
      + 'cuya academia ocupa el propio Castillo.',
  ],
  objectives: {
    '1': 'Subir el cerro y ocupar el Caballero Alto (★) antes de que termine la ronda 12, o eliminar a todos los defensores.',
    '0': 'Resistir hasta el final de la ronda 12, o eliminar a todas las fuerzas atacantes.',
  },
  specialRule: 'Escalas: la unidad de asalto puede subir a los muros (🪜). '
    + 'Donde coloca una escala, el resto de las tropas de EEUU también puede cruzar el muro. '
    + 'Encima del muro no hay cobertura.',
  // Formas de empezar la batalla: un jugador con cada bando o dos jugadores en la misma pantalla
  modes: {
    heading: 'Elige tu bando',
    hint: 'México defiende el Castillo; EEUU lo asalta. En un jugador, la IA controla el otro bando.',
    '0': 'Defender como México',
    '1': 'Atacar como EEUU',
    both: 'Dos jugadores',
  },
  controls: [
    'Clic en una unidad propia para seleccionarla: las casillas azules muestran a dónde puede moverse; las rojas, a quién puede atacar.',
    'Primero se mueve y luego se ataca. Atacar o «Esperar» termina la acción de la unidad.',
    'Atacar desde más alto hace más daño, y el castillo y el bosque dan cobertura.',
    'Entre un nivel y otro del cerro hay desnivel: solo se sube o se baja por las rampas, o por los muros con escalas.',
    'Pasa el cursor sobre un enemigo para ver el daño exacto; si no está a tiro, verás el pronóstico desde la mejor casilla a la que puedes moverte.',
    'La artillería no dispara a quemarropa ni después de moverse.',
    'Esc o clic derecho cancela la selección.',
    'En un jugador, la IA mueve el otro bando en su turno; mientras tanto no puedes dar órdenes.',
    'Para no esperar a la IA, pulsa «Saltar turno» o Espacio; en Ajustes puedes acelerar el juego a ×2 o ×4.',
  ],
  // Lo mismo para jugar con el dedo (spec juego-en-movil): sin clic, cursor ni teclas
  controlsTouch: [
    'Toca una unidad propia para seleccionarla: las casillas azules muestran a dónde puede moverse; las rojas, a quién puede atacar.',
    'Toca una casilla o un enemigo para ver qué hay y el daño exacto; toca otra vez la misma casilla para moverte o atacar.',
    'Primero se mueve y luego se ataca. Atacar o «Esperar» termina la acción de la unidad.',
    'Atacar desde más alto hace más daño, y el castillo y el bosque dan cobertura.',
    'Entre un nivel y otro del cerro hay desnivel: solo se sube o se baja por las rampas, o por los muros con escalas.',
    'Si un enemigo no está a tiro, al tocarlo verás el pronóstico desde la mejor casilla a la que puedes moverte.',
    'La artillería no dispara a quemarropa ni después de moverse.',
    'Toca la unidad seleccionada, o dos veces una casilla vacía, para cancelar la selección.',
    'En un jugador, la IA mueve el otro bando en su turno; mientras tanto no puedes dar órdenes.',
    'Para no esperar a la IA, pulsa «Saltar turno»; «Pausa» abre el menú. En Ajustes puedes acelerar el juego a ×2 o ×4.',
  ],
};

export const HISTORICAL_CONTEXT = {
  title: 'Contexto histórico',
  sections: [
    {
      heading: 'La guerra',
      body: 'Entre 1846 y 1848, Estados Unidos invadió México. Tras desembarcar en Veracruz, el ejército de Winfield Scott '
        + 'avanzó hacia la capital y, en agosto y septiembre de 1847, venció en Contreras, Churubusco y Molino del Rey. '
        + 'El cerro de Chapultepec era el último gran obstáculo antes de las garitas de la ciudad.',
    },
    {
      heading: 'El Castillo',
      body: 'En lo alto del cerro estaba el Castillo, sede del Colegio Militar. Lo defendía el general Nicolás Bravo. '
        + 'En la falda del cerro, el batallón de San Blas, al mando del teniente coronel Felipe Santiago Xicoténcatl, '
        + 'contuvo el avance hasta que su jefe cayó.',
    },
    {
      heading: 'El asalto',
      body: 'El 12 de septiembre los estadounidenses bombardearon el Castillo. El 13 atacaron por el poniente, a través del bosque, '
        + 'y por el sur. Las escalas para trepar los muros llegaron con retraso y las tropas esperaron al pie de las murallas bajo el fuego. '
        + 'Cuando por fin las colocaron, el Castillo cayó esa misma mañana y Bravo fue hecho prisionero.',
    },
    {
      heading: 'Los Niños Héroes',
      body: 'Entre los defensores murieron seis cadetes: Juan de la Barrera, Juan Escutia, Francisco Márquez, Agustín Melgar, '
        + 'Fernando Montes de Oca y Vicente Suárez. Según la tradición, Escutia se arrojó envuelto en la bandera para que no cayera en manos enemigas.',
    },
    {
      heading: 'Después',
      body: 'Ese mismo día, en Mixcoac, fueron ahorcados soldados del Batallón de San Patricio, desertores irlandeses del ejército '
        + 'estadounidense que habían luchado del lado mexicano. El 14 de septiembre la ciudad fue ocupada. Con el Tratado de Guadalupe Hidalgo '
        + '(2 de febrero de 1848), México perdió más de la mitad de su territorio.',
    },
  ],
};

export const EPILOGUES = {
  castillo: {
    title: 'El Castillo ha caído',
    body: 'Las tropas de EEUU alcanzan el Caballero Alto. Así ocurrió también en la historia: '
      + 'el 13 de septiembre de 1847 la bandera estadounidense se izó sobre Chapultepec y al día siguiente la capital fue ocupada.',
  },
  resistencia: {
    title: 'Chapultepec resiste',
    body: 'Los defensores aguantan hasta el final. La historia fue distinta: el Castillo cayó esa misma mañana, '
      + 'pero la resistencia de los cadetes y del batallón de San Blas se convirtió en símbolo de la defensa del país.',
  },
  eliminacion: {
    '1': {
      title: 'La guarnición ha caído',
      body: 'No queda un solo defensor en pie. En 1847, entre los caídos de Chapultepec estuvieron seis cadetes del Colegio Militar, '
        + 'recordados hoy como los Niños Héroes.',
    },
    '0': {
      title: 'El asalto ha fracasado',
      body: 'Las columnas atacantes han sido destruidas al pie del cerro. La historia fue distinta: '
        + 'el Castillo cayó el 13 de septiembre de 1847 y la Ciudad de México fue ocupada al día siguiente.',
    },
  },
};

export const getEpilogue = ({ winner, reason }) =>
  reason === 'eliminacion' ? EPILOGUES.eliminacion[winner] : EPILOGUES[reason];

// Pantalla de título (menús y pantallas fuera de la batalla)
export const TITLE = {
  name: 'Sangre y Bronce: 1847',
  subtitle: 'La batalla de Chapultepec',
  start: 'Pulsa para empezar',
  // «Continuar» solo aparece con una partida guardada (src/board/saveStorage.js)
  options: {
    continuar: 'Continuar',
    nueva: 'Nueva partida',
    historia: 'Contexto histórico',
    ajustes: 'Ajustes',
    creditos: 'Créditos',
  },
};

// Aviso a pantalla completa con el teléfono en vertical (src/board/RotateNotice.jsx)
export const ROTATE_NOTICE = {
  title: 'Gira el teléfono',
  text: 'La batalla se juega en horizontal. La partida te espera.',
};

// Créditos: el proyecto y las tecnologías. Los nombres de las personas los añade el equipo
export const CREDITS = {
  title: 'Créditos',
  intro: 'Sangre y Bronce: 1847 es una prueba de concepto de un juego táctico por turnos sobre la batalla de Chapultepec.',
  original: 'El arte en pixel y la música de la batalla son originales y se generan en código: no hay imágenes ni grabaciones externas.',
  // Por verificar: la autoría se atribuye a Genaro Codina (a veces se discute con Fernando Villalpando)
  // y la fecha varía entre 1891 y 1892 según la fuente
  music: 'La música del título es un arreglo sintetizado de la Marcha de Zacatecas, de Genaro Codina (c. 1891–1892, dominio público; autoría y fecha por verificar), transcrito de una edición para piano de 1904. Es posterior a la batalla: suena en el menú, no en el campo.',
  techHeading: 'Hecho con',
  tech: [
    'React y Vite',
    'boardgame.io (motor de turnos)',
    'PixiJS (tablero isométrico)',
    'Materia UI (ventanas y menús)',
    'Web Audio API (música y efectos sintetizados)',
  ],
};

// Pantalla de final
export const ENDING = {
  victory: 'Victoria',
  defeat: 'Derrota',
  victoryOf: 'Victoria de',
  summaryHeading: 'Resumen de la batalla',
  rounds: 'Rondas jugadas',
  losses: 'Bajas',
  ladders: 'Escalas colocadas',
  revancha: 'Revancha',
  menu: 'Menú principal',
};
