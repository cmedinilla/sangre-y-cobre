## MODIFIED Requirements

### Requirement: Turno de la IA
Cuando es el turno del bando de la IA y la partida no ha terminado, la IA SHALL jugar sola, un move a la vez, las acciones que decide `ia-enemiga` hasta que el turno pase al otro bando o termine la partida. La IA MUST NOT actuar antes de que el jugador elija el modo ni mientras la pausa está abierta.

#### Scenario: La IA juega su turno completo
- **WHEN** empieza el turno del bando de la IA
- **THEN** cada unidad de ese bando se mueve, ataca o espera sin intervención del jugador, y el turno pasa al jugador humano

#### Scenario: Informe abierto
- **WHEN** el informe de misión está abierto antes de elegir modo
- **THEN** la IA no hace ninguna acción

#### Scenario: Pausa durante el turno de la IA
- **WHEN** el jugador abre la pausa mientras la IA anuncia un move
- **THEN** el move no se ejecuta hasta que el jugador pulsa «Continuar»

### Requirement: Entrada bloqueada en el turno de la IA
Durante el turno de la IA, el jugador MUST NOT poder seleccionar unidades, ordenar movimientos o ataques, esperar ni terminar el turno. El encabezado SHALL indicar que la IA está jugando, y el panel y la pausa SHALL seguir disponibles.

#### Scenario: Clic durante el turno de la IA
- **WHEN** el jugador hace clic en una unidad o casilla durante el turno de la IA
- **THEN** no se selecciona nada ni se ejecuta ninguna acción

#### Scenario: Menú durante el turno de la IA
- **WHEN** es el turno de la IA
- **THEN** "Esperar" y "Fin de turno" están desactivados
