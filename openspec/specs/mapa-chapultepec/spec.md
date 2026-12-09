# mapa-chapultepec Specification

## Purpose

Define el trazado del escenario de Chapultepec: franjas de altura, rampas, muros, puerta, despliegue inicial y objetivos. Es lo que da forma al ascenso de EEUU y a la defensa de México.

## Requirements

### Requirement: Franjas de altura
El mapa SHALL medir 12 × 16 casillas, con la cima en la fila 0, y tener cinco franjas de altura que suben hacia el Castillo: 0 (filas 11–15), 1 (8–10), 2 (6–7), 3 (4–5) y 4 (0–3).

#### Scenario: Pie y cima
- **WHEN** se crea la partida de Chapultepec
- **THEN** la fila 15 tiene altura 0 y las filas 0 a 3 tienen altura 4

### Requirement: Rampa principal
Una rampa principal SHALL unir la franja 0 con la puerta del Castillo, en (5,3) y (6,3), pasando por todas las franjas. En cada desnivel, MUST haber al menos dos casillas de rampa contiguas a cada lado.

#### Scenario: Ascenso por la rampa principal
- **WHEN** una infantería de EEUU sin escalas parte del pie del cerro y el mapa no tiene unidades de México
- **THEN** existe una ruta hasta (5,3) que solo cambia de altura entre casillas de rampa

#### Scenario: Ancho en cada desnivel
- **WHEN** se examina cualquier cambio de franja de la rampa principal
- **THEN** hay dos columnas contiguas con casilla de rampa a ambos lados del desnivel

### Requirement: Rampa del flanco este
Una segunda rampa, de una casilla de ancho, SHALL unir la franja 0 con la franja 3 por el flanco este. MUST terminar al pie de los muros, no en la puerta: desde la franja 3, el Castillo solo se alcanza por la puerta o por un muro.

#### Scenario: Llegar al pie del muro este
- **WHEN** una infantería de EEUU parte del pie del cerro por el flanco este y el mapa no tiene unidades de México
- **THEN** existe una ruta hasta la franja 3 que no pasa por la rampa principal

### Requirement: Muros y puerta
La fila 3 SHALL ser muro en x = 1–4 y x = 7–9 y rampa en x = 5–6 (la puerta), con peñascos en los extremos. Sin escalas, MUST NOT haber otro acceso al Castillo que la puerta.

#### Scenario: Castillo cerrado sin escalas
- **WHEN** una infantería de EEUU sin escalas busca una ruta a una casilla del Castillo
- **THEN** toda ruta posible pasa por (5,3) o (6,3)

### Requirement: Cobertura junto a la puerta
Las casillas (4,4), (7,4), (4,5) y (7,5) SHALL ser bosque, para que quien asalta la puerta tenga cobertura a su lado.

#### Scenario: Bosque al pie de la puerta
- **WHEN** se ataca a una unidad en (4,4)
- **THEN** el cálculo de daño le da la cobertura del bosque

### Requirement: Despliegue de la artillería
La artillería de México SHALL empezar en (4,1) y (7,1). Desde ahí, sin moverse, cada pieza MUST poder atacar al menos una casilla de la ladera (fila 4 o mayor).

#### Scenario: Fuego sobre la ladera
- **WHEN** empieza la partida y una unidad de EEUU está en una casilla de la ladera al alcance de la artillería
- **THEN** la artillería puede atacarla sin moverse

### Requirement: Objetivos y límite de rondas
Las casillas objetivo SHALL ser (5,1) y (6,1), el Caballero Alto, y la partida MUST durar como máximo 12 rondas.

#### Scenario: Caballero Alto
- **WHEN** se crea la partida de Chapultepec
- **THEN** las casillas objetivo son (5,1) y (6,1) y el límite es de 12 rondas
