# escalas-de-asalto Specification

## Purpose

Mecánica característica de la demo: los muros del Castillo solo se superan con escalas de asalto, como en el asalto histórico. Implementado en `canUseWall` de `src/game/rules.js` y en el move `moveUnit`.

## Requirements

### Requirement: Subir a los muros
Una unidad con `climbsWalls` (Asalto con escalas, de EEUU) SHALL poder entrar a cualquier casilla de muro, respetando el límite de un nivel de subida. Las demás unidades MUST poder entrar a un muro solo si ya hay una escala de su bando en esa casilla.

#### Scenario: Infantería sin escala
- **WHEN** una infantería intenta entrar a un muro sin escala
- **THEN** la casilla no es alcanzable

### Requirement: Colocar escalas
Cuando una unidad con `climbsWalls` termina su movimiento en un muro sin escala, el juego SHALL colocar ahí una escala de su bando y anotarlo en el registro. La escala MUST quedar para el resto de la partida.

#### Scenario: Escala para todo el bando
- **WHEN** el Asalto con escalas sube a un muro
- **THEN** el registro dice "¡<nombre> coloca una escala en el muro!"
- **AND** la infantería de EEUU puede usar ese muro en turnos siguientes

### Requirement: Muro sin cobertura
Una unidad sobre un muro MUST NOT recibir cobertura, y el muro SHALL bloquear la línea de visión de los ataques que lo atraviesan.

#### Scenario: Expuesto en lo alto del muro
- **WHEN** se ataca a una unidad que está sobre un muro
- **THEN** el cálculo de daño usa cobertura 0
