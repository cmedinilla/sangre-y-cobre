## MODIFIED Requirements

### Requirement: Menú de comandos
El panel SHALL ofrecer un menú con "Esperar" (activo solo con una unidad seleccionada), "Fin de turno" y "Pausa"; el informe de misión y el contexto histórico se abren desde la pausa. Cada elección MUST ejecutarse siempre, aunque se repita la misma opción.

#### Scenario: Elegir dos veces lo mismo
- **WHEN** el jugador elige "Fin de turno" dos veces seguidas
- **THEN** el turno avanza dos veces

### Requirement: Ventanas de la partida
Al cargar la demo SHALL mostrarse la pantalla de título. «Nueva partida» MUST abrir el informe de misión con la elección de modo; elegir un modo MUST iniciar la batalla, y el informe inicial MUST NOT cerrarse con Escape, solo eligiendo un modo o con «Volver al menú». Al terminar MUST abrirse la pantalla de victoria o derrota, que MUST NOT cerrarse con Escape. El sonido de los menús SHALL poder activarse y desactivarse desde el encabezado.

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
