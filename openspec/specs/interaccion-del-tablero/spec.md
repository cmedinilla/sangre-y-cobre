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
El panel SHALL mostrar la unidad bajo el cursor (o la seleccionada): retrato, nombre, bando, barra de HP, ataque, defensa, movimiento, alcance y terreno. Al pasar el cursor sobre un enemigo atacable, el panel MUST mostrar el daño pronosticado e indicar si lo elimina.

#### Scenario: Pronóstico letal
- **WHEN** el daño pronosticado iguala o supera la vida del objetivo
- **THEN** el pronóstico muestra "(eliminado)"

### Requirement: Menú de comandos
El panel SHALL ofrecer un menú con "Esperar" (activo solo con una unidad seleccionada), "Fin de turno", "Informe de misión" y "Contexto histórico". Cada elección MUST ejecutarse siempre, aunque se repita la misma opción.

#### Scenario: Elegir dos veces lo mismo
- **WHEN** el jugador elige "Fin de turno" dos veces seguidas
- **THEN** el turno avanza dos veces

### Requirement: Ventanas de la partida
Al empezar SHALL abrirse el informe de misión con la elección de modo; elegir un modo MUST iniciar la batalla y el informe inicial MUST NOT cerrarse sin elegir. Al terminar MUST abrirse el epílogo con el ganador, que MUST NOT cerrarse con Escape; "Jugar de nuevo" MUST volver al informe inicial. El sonido de los menús SHALL poder activarse y desactivarse desde el encabezado.

#### Scenario: Fin de partida
- **WHEN** se cumple una condición de victoria
- **THEN** aparece el epílogo con opciones "Contexto histórico" y "Jugar de nuevo"

#### Scenario: Empezar eligiendo modo
- **WHEN** el jugador elige un modo en el informe inicial
- **THEN** el informe se cierra y empieza la batalla en ese modo

#### Scenario: Jugar de nuevo
- **WHEN** el jugador elige "Jugar de nuevo" en el epílogo
- **THEN** la partida se reinicia y se abre el informe con la elección de modo

#### Scenario: Escape en el informe inicial
- **WHEN** el jugador pulsa Escape en el informe antes de elegir modo
- **THEN** el informe sigue abierto
