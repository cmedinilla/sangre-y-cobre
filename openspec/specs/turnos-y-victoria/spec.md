# turnos-y-victoria Specification

## Purpose

Define el orden de turnos y rondas de la batalla de Chapultepec y las condiciones con las que cada bando gana. Implementado en `src/game/ChapultepecGame.js` y `checkVictory` de `src/game/rules.js`.

## Requirements

### Requirement: Orden de turnos
El juego SHALL alternar los turnos empezando por EEUU (jugador `'1'`) y siguiendo con México (jugador `'0'`). Una ronda MUST equivaler a un turno de cada bando, y el número de ronda SHALL calcularse como `ceil(turno / 2)`.

#### Scenario: EEUU abre la batalla
- **WHEN** empieza la partida
- **THEN** el jugador en turno es EEUU y la ronda es 1

#### Scenario: México cierra la ronda
- **WHEN** termina el turno de México en la ronda N
- **THEN** el siguiente turno es de EEUU en la ronda N + 1

### Requirement: Reinicio de acciones al empezar el turno
Al comenzar el turno de un bando, todas sus unidades SHALL quedar con `hasMoved` y `hasActed` en `false`, y el registro SHALL anotar la ronda y el bando.

#### Scenario: Unidades listas para actuar
- **WHEN** comienza el turno de un bando
- **THEN** cada una de sus unidades puede volver a moverse y actuar
- **AND** el registro muestra "— Ronda N: <bando> —"

### Requirement: Fin de turno
El turno SHALL terminar automáticamente cuando todas las unidades del bando en turno hayan actuado. El jugador MUST poder terminarlo antes con "Fin de turno".

#### Scenario: Todas las unidades actuaron
- **WHEN** la última unidad del bando en turno ataca o espera
- **THEN** el turno pasa al otro bando sin acción del jugador

#### Scenario: Fin de turno manual
- **WHEN** el jugador elige "Fin de turno" con unidades sin actuar
- **THEN** el turno pasa al otro bando

### Requirement: Condiciones de victoria
La partida SHALL terminar en cuanto se cumpla una de estas condiciones, evaluadas en este orden:
1. Una unidad de EEUU ocupa una casilla objetivo (el Caballero Alto): gana EEUU, motivo `castillo`.
2. México no tiene unidades: gana EEUU, motivo `eliminacion`.
3. EEUU no tiene unidades: gana México, motivo `eliminacion`.
4. La ronda actual supera `maxRounds` (12 en Chapultepec): gana México, motivo `resistencia`.

#### Scenario: EEUU toma el Caballero Alto
- **WHEN** una unidad de EEUU termina su movimiento en una casilla objetivo
- **THEN** la partida termina con victoria de EEUU por `castillo`

#### Scenario: México resiste
- **WHEN** termina la ronda 12 sin que EEUU ocupe un objetivo ni elimine a los defensores
- **THEN** la partida termina con victoria de México por `resistencia`

#### Scenario: Eliminación
- **WHEN** cae la última unidad de un bando
- **THEN** gana el otro bando por `eliminacion`
