## MODIFIED Requirements

### Requirement: Indicador de turno
El indicador de turno SHALL mostrar, además de la ronda y el bando en turno, cuántas unidades de ese bando faltan por actuar sobre las que tiene. Va en el encabezado o, en el diseño compacto (ver `juego-en-movil`), sobre el tablero. Al empezar cada turno, el tablero MUST mostrar durante menos de dos segundos un aviso con la ronda y el bando, sin bloquear la entrada; con "reducir movimiento" el aviso aparece y desaparece sin desplazarse.

#### Scenario: Unidades por actuar
- **WHEN** México tiene 8 unidades y 5 ya actuaron
- **THEN** el indicador de turno muestra "Por actuar 3/8"

#### Scenario: Cambio de turno
- **WHEN** termina el turno de México y empieza el de EEUU
- **THEN** aparece sobre el tablero un aviso "Ronda N · Turno de EEUU" que se va solo

#### Scenario: Diseño compacto
- **WHEN** la batalla se juega en el diseño compacto
- **THEN** la ronda, el bando y las unidades por actuar se ven sobre el tablero, sin tapar casillas del cerro

### Requirement: Ventanas de la partida
Al cargar la demo SHALL mostrarse la pantalla de título. «Nueva partida» MUST abrir el informe de misión con la elección de modo; elegir un modo MUST iniciar la batalla, y el informe inicial MUST NOT cerrarse con Escape, solo eligiendo un modo o con «Volver al menú». Al terminar MUST abrirse la pantalla de victoria o derrota, que MUST NOT cerrarse con Escape. El sonido de los menús SHALL poder activarse y desactivarse desde Ajustes y, cuando se muestra el encabezado, también desde él.

#### Scenario: Fin de partida
- **WHEN** se cumple una condición de victoria
- **THEN** aparece la pantalla de victoria o derrota con «Revancha», «Menú principal» y «Contexto histórico»

#### Scenario: Empezar eligiendo modo
- **WHEN** el jugador elige un modo en el informe inicial
- **THEN** el informe se cierra y empieza la batalla en ese modo

#### Scenario: Jugar de nuevo
- **WHEN** el jugador elige «Menú principal» en la pantalla de final y luego «Nueva partida»
- **THEN** la partida se reinicia y se abre el informe con la elección de modo

#### Scenario: Escape en el informe inicial
- **WHEN** el jugador pulsa Escape en el informe antes de elegir modo
- **THEN** el informe sigue abierto

#### Scenario: Volver al menú desde el informe
- **WHEN** el jugador pulsa «Volver al menú» en el informe inicial
- **THEN** vuelve a la pantalla de título sin empezar la batalla
