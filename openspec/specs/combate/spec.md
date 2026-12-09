# combate Specification

## Purpose

Define quién puede atacar a quién (alcance, línea de visión, artillería pesada) y cuánto daño se hace. El daño es determinista para que el pronóstico de la UI sea exacto. Implementado en `canAttack`, `attackRange`, `hasLineOfSight` y `computeDamage` de `src/game/rules.js`.

## Requirements

### Requirement: Alcance
Un ataque SHALL estar permitido solo si la distancia Manhattan está entre `minRange` y el alcance efectivo de la unidad. Las unidades a distancia (`range` > 1) MUST ganar +1 de alcance cuando disparan desde una casilla más alta que el objetivo.

#### Scenario: Ventaja de altura para tiradores
- **WHEN** un tirador (alcance 3) dispara desde altura 2 a un objetivo en altura 1 a distancia 4
- **THEN** el ataque está permitido

#### Scenario: Distancia mínima de la artillería
- **WHEN** la artillería (`minRange` 2) tiene un enemigo adyacente
- **THEN** no puede atacarlo

### Requirement: Línea de visión
Los ataques a distancia mayor que 1 SHALL requerir línea de visión: ninguna casilla intermedia (línea de Bresenham) MAY ser un muro ni estar más alta que el más alto de los dos extremos. Los ataques adyacentes MUST NOT requerir línea de visión.

#### Scenario: Muro de por medio
- **WHEN** hay un muro entre el tirador y el objetivo
- **THEN** el ataque no está permitido

### Requirement: Artillería pesada
Una unidad `heavy` (artillería) MUST NOT atacar en un turno en que ya se movió.

#### Scenario: Mover la artillería
- **WHEN** la artillería se movió este turno
- **THEN** no tiene objetivos de ataque

### Requirement: Daño determinista
El daño SHALL ser `max(1, ataque + 2 + ventajaAltura - defensa - cobertura)`, donde `ventajaAltura` es +1 si el atacante está más alto, -1 si está más bajo y 0 si están al mismo nivel, y `cobertura` es la del terreno del objetivo (bosque y castillo 1; el resto 0).

#### Scenario: Daño mínimo
- **WHEN** la defensa y la cobertura superan al ataque
- **THEN** el ataque hace 1 de daño

#### Scenario: Pronóstico exacto
- **WHEN** el jugador pasa el cursor sobre un objetivo válido
- **THEN** el pronóstico muestra exactamente el daño que hará el ataque

### Requirement: Resolución del ataque
Atacar SHALL terminar la acción del atacante (`hasMoved` y `hasActed` en `true`) y registrar el daño. Si la vida del objetivo llega a 0, la unidad MUST retirarse del tablero y del estado, y el registro MUST anunciar su caída.

#### Scenario: Unidad caída
- **WHEN** un ataque deja al objetivo con 0 HP
- **THEN** la unidad desaparece del tablero y el registro dice "<nombre> ha caído"
