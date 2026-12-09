## MODIFIED Requirements

### Requirement: Costo por terreno y por subida
Entrar a una casilla SHALL costar el `moveCost` de su terreno (planicie, rampa y castillo 1; bosque y muro 2). Subir un nivel MUST costar 1 punto extra. Subir más de un nivel en un solo paso MUST estar prohibido; bajar no tiene costo extra. Cambiar de nivel, al subir o al bajar, MUST estar permitido solo si las dos casillas son rampa o si una de ellas es muro; en otro caso, el desnivel es un acantilado infranqueable.

#### Scenario: Subida de un nivel
- **WHEN** una unidad pasa de una rampa de altura 1 a una rampa de altura 2
- **THEN** el paso cuesta 2 puntos de movimiento

#### Scenario: Desnivel infranqueable
- **WHEN** la casilla vecina está dos o más niveles más arriba
- **THEN** la unidad no puede entrar desde ahí

#### Scenario: Acantilado
- **WHEN** una unidad en una planicie de altura 1 intenta pasar a una planicie o a una rampa de altura 2
- **THEN** la unidad no puede entrar desde ahí

#### Scenario: Bajar por un acantilado
- **WHEN** una unidad en una planicie de altura 2 intenta pasar a una planicie de altura 1
- **THEN** la unidad no puede entrar desde ahí

#### Scenario: Subir a un muro
- **WHEN** una unidad que puede usar un muro está en una planicie de altura 3 junto a un muro de altura 4
- **THEN** puede entrar al muro con el costo del muro más 1 por la subida
