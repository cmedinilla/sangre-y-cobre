## ADDED Requirements

### Requirement: Velocidad de las animaciones
Todas las animaciones del tablero (desplazamiento, ataque, destello, sacudida, muerte, número flotante y humo) SHALL durar su tiempo a velocidad ×1 dividido por la velocidad elegida (`modo-de-juego`). Una animación en curso MUST conservar la velocidad con la que empezó. "Reducir movimiento" se aplica igual a cualquier velocidad.

#### Scenario: Movimiento a velocidad ×4
- **WHEN** la velocidad es ×4 y una unidad recorre 3 casillas
- **THEN** la figura llega a su destino en la cuarta parte del tiempo que a ×1

#### Scenario: Reducir movimiento a doble velocidad
- **WHEN** el sistema pide reducir el movimiento, la velocidad es ×2 y un ataque elimina al objetivo
- **THEN** el atacante no embiste y la figura se desvanece sin parpadear, en la mitad de tiempo que a ×1

### Requirement: Acciones saltadas sin animación
Mientras se salta el turno de la IA, el renderizador SHALL colocar las figuras en su casilla y retirar las eliminadas al instante, sin animar desplazamientos, ataques, números flotantes, humo ni muertes.

#### Scenario: Ataque letal saltado
- **WHEN** durante un salto la IA elimina a una unidad
- **THEN** la figura desaparece sin destello, sin número y sin desvanecerse
