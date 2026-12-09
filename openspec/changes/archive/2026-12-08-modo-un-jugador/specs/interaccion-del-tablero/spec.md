# Spec Delta

## MODIFIED Requirements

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
