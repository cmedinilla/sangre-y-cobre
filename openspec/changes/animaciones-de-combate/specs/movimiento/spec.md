## ADDED Requirements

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
