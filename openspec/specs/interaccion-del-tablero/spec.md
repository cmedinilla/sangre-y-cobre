# interaccion-del-tablero Specification

## Purpose

Define cómo el jugador selecciona unidades, ordena acciones y consulta información en el tablero y el panel lateral. Implementado en `src/board/Board.jsx` con componentes de Materia UI.

## Requirements

### Requirement: Selección de unidades
El jugador SHALL poder seleccionar solo unidades propias que no hayan actuado. Hacer clic en la unidad seleccionada MUST deseleccionarla, y hacer clic en otra unidad propia MUST cambiar la selección. Clic derecho, Escape o clic en una casilla no válida MUST cancelar la selección.

#### Scenario: Cambiar de unidad
- **WHEN** hay una unidad seleccionada y el jugador hace clic en otra unidad propia
- **THEN** la nueva unidad queda seleccionada

#### Scenario: Cancelar
- **WHEN** el jugador hace clic derecho en el tablero o pulsa Escape
- **THEN** no queda ninguna unidad seleccionada

### Requirement: Resaltados
Con una unidad seleccionada, el tablero SHALL resaltar las casillas alcanzables (si aún no se movió), los enemigos atacables y la propia unidad. Hacer clic en una casilla alcanzable MUST mover la unidad; hacer clic en un enemigo atacable MUST atacarlo.

#### Scenario: Mover con clic
- **WHEN** el jugador hace clic en una casilla resaltada como alcanzable
- **THEN** la unidad se mueve ahí y sigue seleccionada

### Requirement: Panel de unidad y pronóstico
El panel SHALL mostrar la unidad bajo el cursor (o la seleccionada): retrato, nombre, bando, barra de HP, ataque, defensa, movimiento, alcance, su estado en el turno si es del bando en turno (puede moverse, ya se movió o ya actuó) y la altura y cobertura de su casilla. Al pasar el cursor sobre un enemigo atacable, el panel MUST mostrar el daño pronosticado con su desglose, la vida del objetivo antes y después, e indicar si lo elimina.

#### Scenario: Pronóstico letal
- **WHEN** el daño pronosticado iguala o supera la vida del objetivo
- **THEN** el pronóstico muestra "(eliminado)" y la vida después en 0

#### Scenario: Desglose del pronóstico
- **WHEN** el jugador apunta desde más alto a un enemigo en el bosque
- **THEN** el pronóstico muestra el +1 de altura y el −1 de cobertura, y su total coincide con el daño que hace el ataque

#### Scenario: Estado de la unidad
- **WHEN** el cursor pasa sobre una unidad propia que ya se movió pero no ha atacado
- **THEN** el panel indica "Ya se movió"

#### Scenario: Alcance desde la altura
- **WHEN** el panel muestra un tirador o la artillería
- **THEN** indica que gana +1 de alcance al disparar hacia una casilla más baja

### Requirement: Pronóstico tras moverse
Con una unidad seleccionada que aún no se movió, al pasar el cursor sobre un enemigo que no puede atacar desde su casilla pero sí desde alguna casilla alcanzable, el panel SHALL mostrar el pronóstico desde la mejor de esas casillas y el tablero MUST marcarla. La mejor casilla MUST ser la de más daño y, si empatan, la de menos pasos; el orden de desempate es estable. El pronóstico MUST NOT mover ni atacar por sí solo.

#### Scenario: Enemigo fuera de alcance
- **WHEN** una infantería seleccionada pasa el cursor sobre un enemigo a tres casillas
- **THEN** el panel muestra el pronóstico como "tras moverse" y el tablero marca la casilla desde donde atacaría

#### Scenario: Inalcanzable
- **WHEN** ningún movimiento posible deja al enemigo a tiro
- **THEN** no se muestra pronóstico ni casilla marcada

#### Scenario: Artillería
- **WHEN** la artillería seleccionada pasa el cursor sobre un enemigo fuera de su alcance
- **THEN** no hay pronóstico tras moverse, porque la artillería no ataca después de moverse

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

### Requirement: Registro de combate
Cada entrada del registro SHALL distinguirse por bando (colores de México y EEUU) y por tipo: los cambios de ronda MUST verse como separadores, y las caídas y las escalas MUST destacarse. Las entradas más recientes van arriba y los textos no cambian. Cada entrada MUST conservar su identidad al llegar entradas nuevas, también cuando el registro llega a su límite.

#### Scenario: Ataque de EEUU
- **WHEN** una unidad de EEUU ataca
- **THEN** la entrada "<atacante> ataca a <objetivo>: -N HP" aparece arriba con el color de EEUU

#### Scenario: Caída
- **WHEN** una unidad cae
- **THEN** la entrada "<nombre> ha caído" se destaca del resto

### Requirement: Menú de comandos
El panel SHALL ofrecer un menú con "Esperar" (activo solo con una unidad seleccionada), "Fin de turno" y "Pausa"; el informe de misión y el contexto histórico se abren desde la pausa. Cada elección MUST ejecutarse siempre, aunque se repita la misma opción.

#### Scenario: Elegir dos veces lo mismo
- **WHEN** el jugador elige "Fin de turno" dos veces seguidas
- **THEN** el turno avanza dos veces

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
