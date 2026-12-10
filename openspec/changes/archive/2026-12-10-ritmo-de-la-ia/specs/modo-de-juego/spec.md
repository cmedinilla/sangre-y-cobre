## ADDED Requirements

### Requirement: Velocidad del juego
El jugador SHALL poder elegir la velocidad del juego entre ×1, ×2 y ×4. La velocidad MUST dividir las pausas del turno de la IA y la duración de las animaciones del tablero, y MUST recordarse entre visitas. Sin preferencia guardada, o si el almacenamiento falla, la velocidad es ×1.

#### Scenario: Primera visita
- **WHEN** el jugador abre la demo por primera vez
- **THEN** la velocidad es ×1

#### Scenario: Recordar la velocidad
- **WHEN** el jugador elige ×2 y vuelve a abrir la demo
- **THEN** la velocidad sigue en ×2

#### Scenario: La IA a doble velocidad
- **WHEN** la velocidad es ×2 y la IA juega su turno
- **THEN** cada pausa y cada anuncio dura la mitad que a ×1

### Requirement: Saltar el turno de la IA
Durante el turno de la IA, el jugador SHALL poder saltarlo con «Saltar turno» o con la tecla Espacio. Al saltar, la IA MUST jugar el resto de su turno con las mismas decisiones, sin anuncios ni pausas, y el tablero MUST mostrar el estado final sin animar las acciones saltadas. El salto MUST terminar cuando el turno pasa al jugador o la partida termina. Con la pausa abierta, la IA MUST NOT actuar.

#### Scenario: Saltar a mitad de turno
- **WHEN** la IA ha movido dos unidades y el jugador pulsa «Saltar turno»
- **THEN** las demás unidades de la IA actúan sin anuncios, el registro muestra todas sus acciones y el turno pasa al jugador

#### Scenario: Tecla Espacio
- **WHEN** es el turno de la IA, no hay ninguna ventana abierta y el jugador pulsa Espacio
- **THEN** el turno de la IA se salta como con «Saltar turno»

#### Scenario: Espacio fuera del turno de la IA
- **WHEN** es el turno del jugador y pulsa Espacio
- **THEN** no se salta nada y el juego no cambia

#### Scenario: El salto termina la partida
- **WHEN** durante un salto un move de la IA termina la partida
- **THEN** la IA deja de actuar y se abre la pantalla de final

#### Scenario: Dos jugadores
- **WHEN** la partida es de dos jugadores
- **THEN** «Saltar turno» no está disponible y Espacio no hace nada

## MODIFIED Requirements

### Requirement: Ritmo del turno de la IA
El turno de la IA SHALL tener una pausa visible antes de su primera acción. Cada move de la IA que mueve o ataca MUST anunciarse durante una pausa visible antes de ejecutarse y dejar otra pausa después. Una espera MUST aplicarse sin anuncio y sin pausa propia en cuanto termina la animación de la acción anterior. A velocidad ×1, ninguna de esas pausas MUST superar un segundo, y a otras velocidades se dividen por la velocidad.

#### Scenario: Las acciones no son instantáneas
- **WHEN** la IA va a mover o atacar con una unidad
- **THEN** el move se aplica después de una pausa en la que el jugador ve el anuncio, y el siguiente move no se anuncia hasta después de otra pausa

#### Scenario: Esperar sin pausa
- **WHEN** la IA hace esperar a una unidad
- **THEN** la espera se aplica sin anuncio en cuanto termina la animación anterior, y el anuncio siguiente empieza sin pausa añadida por la espera

#### Scenario: Partida terminada durante el turno de la IA
- **WHEN** un move de la IA termina la partida
- **THEN** la IA no anuncia ni ejecuta ningún move más y se abre el epílogo

### Requirement: Anuncio de la acción de la IA
Antes de ejecutar cada movimiento o ataque, el tablero SHALL anunciarlo con los mismos resaltados que usa el jugador humano: la unidad que actúa MUST verse seleccionada; si el move es de movimiento, MUST resaltarse la casilla de destino; si es un ataque, MUST resaltarse el enemigo atacado. Durante el anuncio, el panel SHALL mostrar la unidad que actúa y, si ataca, el pronóstico de daño con la indicación de si lo elimina. Al ejecutarse el move, el anuncio MUST desaparecer.

#### Scenario: Anuncio de movimiento
- **WHEN** la IA va a mover una unidad
- **THEN** la unidad aparece seleccionada, solo la casilla de destino aparece resaltada como alcanzable y el panel muestra esa unidad

#### Scenario: Anuncio de ataque
- **WHEN** la IA va a atacar a una unidad del jugador
- **THEN** la unidad atacante aparece seleccionada, el objetivo aparece resaltado como atacable y el panel muestra el pronóstico de daño

#### Scenario: Anuncio de espera
- **WHEN** la IA va a hacer esperar a una unidad
- **THEN** ninguna unidad aparece seleccionada por la espera y no se resalta ninguna casilla

#### Scenario: Reinicio durante el anuncio
- **WHEN** la partida se reinicia mientras hay un anuncio en pantalla
- **THEN** el anuncio desaparece y no se ejecuta su move

### Requirement: Esperar a las animaciones
En el turno de la IA, la pausa tras cada move SHALL durar al menos lo que dura la animación de ese move en el tablero a la velocidad elegida, de modo que el siguiente anuncio no empiece mientras la acción anterior todavía se anima. A velocidad ×1, esa pausa MUST NOT superar un segundo. Durante un salto del turno no hay pausas ni animaciones.

#### Scenario: Ataque letal de la IA
- **WHEN** la IA elimina a una unidad del jugador
- **THEN** el anuncio de su siguiente acción aparece después de que la unidad caída terminó de desvanecerse

#### Scenario: Ataque letal a doble velocidad
- **WHEN** la velocidad es ×2 y la IA elimina a una unidad del jugador
- **THEN** la unidad caída se desvanece en la mitad de tiempo y el siguiente anuncio aparece al terminar

### Requirement: Entrada bloqueada en el turno de la IA
Durante el turno de la IA, el jugador MUST NOT poder seleccionar unidades, ordenar movimientos o ataques, esperar ni terminar el turno. El encabezado SHALL indicar que la IA está jugando, y el panel, la pausa y «Saltar turno» SHALL seguir disponibles.

#### Scenario: Clic durante el turno de la IA
- **WHEN** el jugador hace clic en una unidad o casilla durante el turno de la IA
- **THEN** no se selecciona nada ni se ejecuta ninguna acción

#### Scenario: Menú durante el turno de la IA
- **WHEN** es el turno de la IA
- **THEN** "Esperar" y "Fin de turno" están desactivados y "Saltar turno" está activo

#### Scenario: Menú en el turno del jugador
- **WHEN** es el turno del jugador humano
- **THEN** "Saltar turno" está desactivado
