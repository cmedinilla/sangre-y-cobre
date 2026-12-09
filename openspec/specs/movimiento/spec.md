# movimiento Specification

## Purpose

Define cómo se mueven las unidades sobre la cuadrícula con terreno y elevación: costos, subidas, bloqueos y las casillas alcanzables. Implementado en `stepCost` y `reachableCells` de `src/game/rules.js` y en el move `moveUnit`.

## Requirements

### Requirement: Cuadrícula ortogonal
El tablero SHALL ser una cuadrícula indexada como `index = y * width + x`, y el movimiento MUST hacerse solo entre vecinos ortogonales (sin diagonales).

#### Scenario: Sin diagonales
- **WHEN** una unidad está en (2, 2)
- **THEN** sus vecinos directos son (2, 1), (3, 2), (2, 3) y (1, 2)

### Requirement: Costo por terreno y por subida
Entrar a una casilla SHALL costar el `moveCost` de su terreno (planicie, rampa y castillo 1; bosque y muro 2). Subir un nivel MUST costar 1 punto extra. Subir más de un nivel en un solo paso MUST estar prohibido; bajar no tiene costo extra.

#### Scenario: Subida de un nivel
- **WHEN** una unidad pasa de una planicie de altura 1 a una planicie de altura 2
- **THEN** el paso cuesta 2 puntos de movimiento

#### Scenario: Desnivel infranqueable
- **WHEN** la casilla vecina está dos o más niveles más arriba
- **THEN** la unidad no puede entrar desde ahí

### Requirement: Terreno intransitable
El peñasco SHALL ser intransitable para todos. El muro SHALL ser intransitable salvo con escalas (ver `escalas-de-asalto`).

#### Scenario: Peñasco
- **WHEN** se calculan las casillas alcanzables
- **THEN** ningún peñasco aparece entre ellas

### Requirement: Casillas alcanzables
Las casillas alcanzables SHALL ser las de costo total menor o igual al `movement` de la unidad (camino de menor costo). La unidad MAY atravesar casillas con aliados, MUST NOT atravesar casillas con enemigos y MUST NOT terminar en una casilla ocupada.

#### Scenario: Atravesar aliados
- **WHEN** un aliado bloquea el camino más corto
- **THEN** la unidad puede pasar a través de él, pero no detenerse en su casilla

#### Scenario: Enemigos bloquean
- **WHEN** un enemigo está en el camino
- **THEN** la unidad debe rodearlo o no llega

### Requirement: Ruta del movimiento
Para toda casilla alcanzable, las reglas SHALL poder dar la ruta de menor costo desde la casilla de la unidad: la lista de casillas vecinas entre sí, empezando en el origen y terminando en el destino, con las mismas reglas de costo, subida y bloqueo que las casillas alcanzables. Si hay varias rutas de igual costo, MUST elegirse siempre la misma.

#### Scenario: Rodear un obstáculo
- **WHEN** una unidad se mueve a una casilla que solo se alcanza rodeando terreno intransitable
- **THEN** la ruta rodea el obstáculo y cada paso va a una casilla vecina

#### Scenario: Ruta más barata
- **WHEN** el destino se alcanza por un camino recto que sube una cuesta o por otro sin subidas de menor costo total
- **THEN** la ruta es la de menor costo total

#### Scenario: Atravesar aliados
- **WHEN** el camino más barato pasa por una casilla ocupada por un aliado
- **THEN** la ruta lo atraviesa, y nunca pasa por una casilla con un enemigo

### Requirement: Una vez por turno
Cada unidad SHALL moverse como máximo una vez por turno. Moverse MUST NOT terminar la acción de la unidad: después aún puede atacar o esperar.

#### Scenario: Mover y luego atacar
- **WHEN** una unidad se mueve junto a un enemigo
- **THEN** sigue seleccionable y puede atacarlo en el mismo turno

#### Scenario: Segundo movimiento rechazado
- **WHEN** una unidad que ya se movió intenta moverse otra vez
- **THEN** el move devuelve `INVALID_MOVE`
