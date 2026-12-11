# juego-en-movil Specification

## Purpose

Define cómo se juega la demo en un teléfono o una tablet: qué cambia al tocar con el dedo en vez de usar el ratón, cómo se reorganiza la pantalla cuando la ventana es baja (teléfono en horizontal), qué pasa en vertical y qué textos cambian según la entrada.

## Requirements

### Requirement: Detección de la entrada y la pantalla
El juego SHALL adaptarse a lo que el dispositivo puede hacer, no al nombre del navegador ni del dispositivo. Cada toque o clic MUST interpretarse según con qué se hizo: el dedo sigue el flujo táctil; el ratón y el lápiz, el de siempre. Los textos de ayuda y el aviso para girar MUST depender de si el puntero principal es el dedo, y el diseño compacto solo del alto de la ventana. Todo MUST reajustarse sin recargar al cambiar la orientación o el tamaño.

#### Scenario: Escritorio con ratón
- **WHEN** el jugador juega en un escritorio con ratón y una ventana de 1280 × 800
- **THEN** la interacción, el diseño y los textos son los de siempre

#### Scenario: Girar sin recargar
- **WHEN** el jugador pasa el teléfono de vertical a horizontal a mitad de la partida
- **THEN** el diseño cambia sin recargar la página y la partida sigue igual

#### Scenario: Portátil con pantalla táctil
- **WHEN** en un portátil con pantalla táctil el jugador hace clic con el ratón sobre un enemigo atacable
- **THEN** lo ataca con ese clic, como siempre; si en cambio lo toca con el dedo, primero ve el pronóstico

### Requirement: Tocar para enfocar
Con el dedo, tocar una casilla SHALL enfocarla: la casilla enfocada MUST hacer el papel que con ratón hace la casilla bajo el cursor (panel de la unidad, pronóstico y pronóstico «tras moverse» con su casilla marcada), y el tablero MUST marcarla. Tocar una unidad propia que aún puede actuar MUST seleccionarla o deseleccionarla con un solo toque, igual que con ratón. En el turno de la IA, tocar MUST solo enfocar para consultar.

#### Scenario: Ver el daño antes de atacar
- **WHEN** hay una infantería seleccionada y el jugador toca un enemigo atacable
- **THEN** el panel muestra el pronóstico con su desglose y el enemigo no recibe daño todavía

#### Scenario: Pronóstico tras moverse
- **WHEN** hay una unidad seleccionada sin mover y el jugador toca un enemigo que solo podría atacar tras moverse
- **THEN** el panel muestra el pronóstico «tras moverse» y el tablero marca la casilla desde donde atacaría

#### Scenario: Consultar en el turno de la IA
- **WHEN** es el turno de la IA y el jugador toca una unidad enemiga
- **THEN** el panel muestra esa unidad y no se ejecuta ninguna acción

### Requirement: Fin del foco
El foco táctil SHALL borrarse al ejecutarse una acción, al cambiar la unidad seleccionada y al cambiar el turno, de modo que el panel y el pronóstico nunca muestren una casilla que el jugador ya no está mirando.

#### Scenario: Tras atacar
- **WHEN** el jugador ataca con dos toques
- **THEN** no queda ninguna casilla enfocada ni pronóstico a la vista

#### Scenario: Cambio de turno
- **WHEN** el jugador enfoca una casilla y pulsa «Fin de turno»
- **THEN** en el turno siguiente no hay casilla enfocada

### Requirement: Confirmar con un segundo toque
Con el dedo, mover y atacar SHALL requerir dos toques sobre la misma casilla: el primero la enfoca y el segundo, si allí la unidad seleccionada puede moverse o atacar, ejecuta la acción. Tocar otra casilla entre los dos MUST solo cambiar el foco. Tocar dos veces seguidas una casilla donde no se puede actuar MUST cancelar la selección. Con ratón, un clic MUST seguir moviendo o atacando directamente.

#### Scenario: Atacar
- **WHEN** hay una unidad seleccionada y el jugador toca dos veces seguidas un enemigo atacable
- **THEN** la unidad lo ataca una sola vez

#### Scenario: Mover
- **WHEN** hay una unidad seleccionada y el jugador toca una casilla alcanzable
- **THEN** la casilla queda marcada y la unidad no se mueve hasta que vuelve a tocarla

#### Scenario: Cambiar de idea
- **WHEN** el jugador toca un enemigo atacable y luego toca otro enemigo atacable
- **THEN** ninguno recibe daño y el panel muestra el pronóstico contra el segundo

#### Scenario: Cancelar con el dedo
- **WHEN** hay una unidad seleccionada y el jugador toca dos veces una casilla vacía fuera de su alcance
- **THEN** no queda ninguna unidad seleccionada

### Requirement: Diseño compacto en horizontal
Con la ventana de 500 px de alto o menos, la batalla SHALL caber en la pantalla sin desplazar la página: el tablero MUST verse entero, escalado al alto disponible, y sin encabezado («Sonido» y «Música» siguen en Ajustes). El panel MUST ir en una columna a la derecha con el consejo, la unidad, el pronóstico y los comandos primero; el objetivo y el registro, debajo, desplazando solo esa columna.

#### Scenario: Teléfono en horizontal
- **WHEN** el jugador juega en un teléfono en horizontal con una ventana de 844 × 360
- **THEN** ve el tablero entero y el panel a su derecha, la página no se desplaza y «Fin de turno» está visible sin desplazar nada

#### Scenario: Tablet
- **WHEN** el jugador juega en una tablet en horizontal con una ventana de 1180 × 820
- **THEN** el diseño es el de siempre, con el flujo táctil al tocar

### Requirement: Ventanas en pantallas bajas
Con 500 px de alto o menos, las ventanas (título, informe, pausa, ajustes, créditos y final) SHALL caber en la pantalla o poder leerse enteras desplazándose dentro de ellas, y sus botones MUST poder pulsarse.

#### Scenario: Informe de misión en el teléfono
- **WHEN** el informe de misión no cabe en el alto de la ventana
- **THEN** su contenido se desplaza dentro de la ventana y los botones para elegir modo se pueden pulsar

### Requirement: Aviso para girar el teléfono
Cuando el puntero principal es el dedo, la ventana está en vertical y mide menos de 600 px de ancho, el juego SHALL mostrar un aviso a pantalla completa que pide girar el teléfono. Mientras se ve el aviso, la IA MUST NOT actuar y el tablero MUST NOT aceptar toques. Al girar el teléfono, el aviso MUST desaparecer y la partida MUST seguir donde estaba.

#### Scenario: Abrir en vertical
- **WHEN** el jugador abre la demo con el teléfono en vertical
- **THEN** ve el aviso para girar el teléfono en lugar de la partida

#### Scenario: Girar a mitad del turno de la IA
- **WHEN** la IA está jugando y el jugador pone el teléfono en vertical
- **THEN** la IA se detiene y, al volver a horizontal, sigue con su turno

### Requirement: Textos según la entrada
Cuando el puntero principal es el dedo, los consejos del tutorial y la ayuda del informe de misión SHALL usar una versión táctil. Esa versión habla de tocar, de tocar otra vez para confirmar y de los botones «Pausa» y «Saltar turno». MUST NOT mencionar el clic, el cursor, el clic derecho ni las teclas Esc y Espacio. Los consejos MUST ser los mismos, en el mismo orden y completándose con las mismas acciones; solo cambia el texto.

#### Scenario: Consejo de ataque en táctil
- **WHEN** en un teléfono aparece el consejo de atacar
- **THEN** dice que se toque al enemigo para ver el daño y otra vez para atacar

### Requirement: Sin gestos del navegador en el tablero
Al tocar el tablero, un toque doble MUST NOT hacer zoom en la página, mantener pulsado MUST NOT abrir el menú ni la selección de texto del navegador, y cada toque MUST responder sin el retraso que añaden algunos navegadores por esperar un toque doble.

#### Scenario: Toque doble para atacar
- **WHEN** el jugador toca dos veces rápido un enemigo atacable
- **THEN** la unidad lo ataca y la página no cambia de zoom
