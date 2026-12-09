## MODIFIED Requirements

### Requirement: Avance hacia el objetivo
Cuando ninguna opción hace daño, la IA SHALL preferir las casillas más cercanas a las casillas objetivo del escenario, con un peso menor que cualquier diferencia de daño. La cercanía MUST medirse como el costo de la ruta más barata hasta el objetivo con las reglas de movimiento de la unidad, sin contar a las demás unidades, y no como distancia en línea recta. Si el bando es EEUU y puede ocupar una casilla objetivo, MUST elegir esa opción por encima de cualquier otra.

#### Scenario: Sin enemigos al alcance
- **WHEN** una unidad de EEUU no puede atacar a nadie en este turno
- **THEN** la IA la mueve a la casilla alcanzable más cercana a una casilla objetivo, entre las de igual riesgo

#### Scenario: Rodear un acantilado
- **WHEN** una unidad de EEUU está al pie de un acantilado, el objetivo queda justo encima y la rampa está a un lado
- **THEN** la IA la mueve hacia la rampa, aunque se aleje en línea recta del objetivo

#### Scenario: Tomar el Caballero Alto
- **WHEN** una unidad de EEUU puede terminar su movimiento en una casilla objetivo
- **THEN** la IA la mueve ahí
