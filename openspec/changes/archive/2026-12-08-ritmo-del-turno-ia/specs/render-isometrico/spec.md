## ADDED Requirements

### Requirement: Desplazamiento animado de unidades
Cuando una unidad cambia de casilla entre un estado y el siguiente, el renderizador SHALL deslizar su figura en línea recta de la casilla de origen a la de destino en no más de medio segundo, y al terminar MUST quedar pintada según su profundidad. Si el sistema pide reducir el movimiento, la figura MUST colocarse directamente en el destino. Las unidades nuevas MUST aparecer en su casilla sin desplazamiento.

#### Scenario: Movimiento de una unidad
- **WHEN** una unidad, del bando que sea, se mueve a otra casilla
- **THEN** su figura se desliza desde la casilla de origen y termina sobre la casilla de destino, pintada según su profundidad

#### Scenario: Reducir movimiento
- **WHEN** el sistema tiene activada la preferencia de reducir movimiento y una unidad se mueve
- **THEN** la figura aparece directamente en la casilla de destino

#### Scenario: Nuevo estado durante el desplazamiento
- **WHEN** llega un estado nuevo mientras una figura todavía se desliza
- **THEN** la figura termina en la casilla que indica el estado más reciente

#### Scenario: Unidades nuevas
- **WHEN** empieza la partida o se reinicia
- **THEN** cada figura aparece directamente en su casilla, sin desplazarse
