## MODIFIED Requirements

### Requirement: Efectos de combate
Con los efectos activos, cada acción nueva de `G.lastAction` SHALL sonar sincronizada con su animación a la velocidad elegida: pasos al moverse, y al atacar un disparo de mosquete (alcance mayor que 1), un cañonazo (artillería) o un golpe cuerpo a cuerpo (alcance 1), seguido del impacto en el objetivo y, si lo elimina, de su caída. El primer estado de la partida, el reinicio y las acciones saltadas del turno de la IA MUST NOT sonar.

#### Scenario: Cañonazo
- **WHEN** la artillería ataca a una unidad
- **THEN** suena un cañonazo al salir el fogonazo y un impacto cuando el objetivo destella

#### Scenario: Unidad eliminada
- **WHEN** un ataque elimina al objetivo
- **THEN** tras el impacto suena la caída

#### Scenario: Reinicio
- **WHEN** el jugador pulsa «Revancha» o «Reiniciar batalla»
- **THEN** no suena ningún efecto por las unidades que vuelven a su sitio

#### Scenario: Pasos a doble velocidad
- **WHEN** la velocidad es ×2 y una unidad recorre 3 casillas
- **THEN** los tres pasos suenan a la mitad del intervalo que a ×1, cada uno al llegar a su casilla

#### Scenario: Turno saltado
- **WHEN** el jugador salta el turno de la IA
- **THEN** no suena ningún efecto por las acciones saltadas
