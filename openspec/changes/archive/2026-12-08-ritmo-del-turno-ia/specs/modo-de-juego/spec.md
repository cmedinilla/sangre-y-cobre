## ADDED Requirements

### Requirement: Ritmo del turno de la IA
El turno de la IA SHALL tener una pausa visible antes de su primera acción. Cada move de la IA MUST anunciarse durante una pausa visible antes de ejecutarse y dejar otra pausa después. Ninguna de esas pausas MUST superar un segundo.

#### Scenario: Las acciones no son instantáneas
- **WHEN** la IA va a ejecutar un move
- **THEN** el move se aplica después de una pausa en la que el jugador ve el anuncio, y el siguiente move no se anuncia hasta después de otra pausa

#### Scenario: Partida terminada durante el turno de la IA
- **WHEN** un move de la IA termina la partida
- **THEN** la IA no anuncia ni ejecuta ningún move más y se abre el epílogo

### Requirement: Anuncio de la acción de la IA
Antes de ejecutar cada move, el tablero SHALL anunciarlo con los mismos resaltados que usa el jugador humano: la unidad que actúa MUST verse seleccionada; si el move es de movimiento, MUST resaltarse la casilla de destino; si es un ataque, MUST resaltarse el enemigo atacado. Durante el anuncio, el panel SHALL mostrar la unidad que actúa y, si ataca, el pronóstico de daño con la indicación de si lo elimina. Al ejecutarse el move, el anuncio MUST desaparecer.

#### Scenario: Anuncio de movimiento
- **WHEN** la IA va a mover una unidad
- **THEN** la unidad aparece seleccionada, solo la casilla de destino aparece resaltada como alcanzable y el panel muestra esa unidad

#### Scenario: Anuncio de ataque
- **WHEN** la IA va a atacar a una unidad del jugador
- **THEN** la unidad atacante aparece seleccionada, el objetivo aparece resaltado como atacable y el panel muestra el pronóstico de daño

#### Scenario: Anuncio de espera
- **WHEN** la IA va a hacer esperar a una unidad
- **THEN** solo esa unidad aparece seleccionada, sin casillas ni objetivos resaltados

#### Scenario: Reinicio durante el anuncio
- **WHEN** la partida se reinicia mientras hay un anuncio en pantalla
- **THEN** el anuncio desaparece y no se ejecuta su move
