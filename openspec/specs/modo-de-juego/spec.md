# modo-de-juego Specification

## Purpose

Define cómo se elige entre jugar solo contra la IA (y con qué bando) o dos personas en la misma pantalla, cómo juega la IA el turno de su bando y qué puede hacer el jugador humano mientras tanto.

## Requirements

### Requirement: Elección de modo
Al empezar la partida, el jugador SHALL elegir entre defender como México, atacar como EEUU o dos jugadores en la misma pantalla. En un jugador, la IA MUST controlar el bando que el jugador no eligió; en dos jugadores, ningún bando lo controla la IA.

#### Scenario: Jugar como México
- **WHEN** el jugador elige defender como México
- **THEN** la IA controla a EEUU y empieza a jugar el primer turno

#### Scenario: Dos jugadores
- **WHEN** el jugador elige dos jugadores
- **THEN** ambos bandos se controlan desde la pantalla y la IA no hace ninguna acción

### Requirement: Turno de la IA
Cuando es el turno del bando de la IA y la partida no ha terminado, la IA SHALL jugar sola, un move a la vez, las acciones que decide `ia-enemiga` hasta que el turno pase al otro bando o termine la partida. La IA MUST NOT actuar antes de que el jugador elija el modo.

#### Scenario: La IA juega su turno completo
- **WHEN** empieza el turno del bando de la IA
- **THEN** cada unidad de ese bando se mueve, ataca o espera sin intervención del jugador, y el turno pasa al jugador humano

#### Scenario: Informe abierto
- **WHEN** el informe de misión está abierto antes de elegir modo
- **THEN** la IA no hace ninguna acción

### Requirement: Acción completa por unidad
Cuando la IA mueve una unidad, SHALL terminar la acción de esa unidad (atacar o esperar) antes de mover o hacer actuar a otra.

#### Scenario: Mover y luego atacar
- **WHEN** la IA mueve una unidad que todavía no ha actuado
- **THEN** su siguiente move es el ataque o la espera de esa misma unidad

### Requirement: Entrada bloqueada en el turno de la IA
Durante el turno de la IA, el jugador MUST NOT poder seleccionar unidades, ordenar movimientos o ataques, esperar ni terminar el turno. El encabezado SHALL indicar que la IA está jugando, y el panel, el informe y el contexto histórico SHALL seguir disponibles.

#### Scenario: Clic durante el turno de la IA
- **WHEN** el jugador hace clic en una unidad o casilla durante el turno de la IA
- **THEN** no se selecciona nada ni se ejecuta ninguna acción

#### Scenario: Menú durante el turno de la IA
- **WHEN** es el turno de la IA
- **THEN** "Esperar" y "Fin de turno" están desactivados

### Requirement: Objetivo del jugador
En un jugador, el panel de objetivo SHALL mostrar siempre el objetivo del bando del jugador humano. En dos jugadores MUST mostrar el del bando en turno.

#### Scenario: Turno de la IA en un jugador
- **WHEN** el jugador defiende como México y es el turno de EEUU
- **THEN** el panel de objetivo sigue mostrando el objetivo de México
