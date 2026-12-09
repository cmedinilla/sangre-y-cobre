## ADDED Requirements

### Requirement: Registro de la última acción
Cada move válido SHALL dejar en el estado la última acción con un número de orden mayor que el de la anterior. Mover MUST registrar la unidad y la ruta recorrida; atacar MUST registrar el atacante, el objetivo, su casilla, el daño hecho y si lo eliminó; esperar MUST registrar la unidad. Al empezar la partida no hay última acción. Un move rechazado MUST NOT cambiarla.

#### Scenario: Ataque letal
- **WHEN** un ataque deja al objetivo con 0 HP
- **THEN** la última acción es un ataque con el daño hecho, la casilla del objetivo y la marca de eliminado, aunque el objetivo ya no esté en el estado

#### Scenario: Movimiento
- **WHEN** una unidad se mueve a una casilla alcanzable
- **THEN** la última acción es un movimiento de esa unidad con la ruta de menor costo hasta el destino

#### Scenario: Move rechazado
- **WHEN** un move es inválido
- **THEN** la última acción sigue siendo la anterior
