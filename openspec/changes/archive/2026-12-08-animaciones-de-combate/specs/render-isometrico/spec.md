## MODIFIED Requirements

### Requirement: Desplazamiento animado de unidades
Cuando la última acción es un movimiento, el renderizador SHALL llevar la figura por la ruta registrada, casilla por casilla y con un pequeño salto en cada paso, y al terminar MUST quedar pintada según su profundidad. Si una unidad cambia de casilla sin que la última acción lo explique, o el sistema pide reducir el movimiento, la figura MUST colocarse directamente en su casilla. Las unidades nuevas MUST aparecer sin desplazamiento.

#### Scenario: Movimiento de una unidad
- **WHEN** una unidad, del bando que sea, se mueve a otra casilla
- **THEN** su figura pasa por cada casilla de la ruta y termina sobre la casilla de destino, pintada según su profundidad

#### Scenario: Reducir movimiento
- **WHEN** el sistema tiene activada la preferencia de reducir movimiento y una unidad se mueve
- **THEN** la figura aparece directamente en la casilla de destino

#### Scenario: Nuevo estado durante el desplazamiento
- **WHEN** llega un estado nuevo mientras una figura todavía recorre su ruta
- **THEN** la figura termina en la casilla que indica el estado más reciente

#### Scenario: Unidades nuevas
- **WHEN** empieza la partida o se reinicia
- **THEN** cada figura aparece directamente en su casilla, sin desplazarse

## ADDED Requirements

### Requirement: Animación de ataque
Cuando la última acción es un ataque, el renderizador SHALL animar al atacante: si su alcance es 1, una embestida corta hacia el objetivo y de vuelta; si ataca a distancia, un fogonazo y una nube de humo en su arma, mayores en la artillería. La reacción del objetivo MUST empezar después del golpe o del disparo.

#### Scenario: Cuerpo a cuerpo
- **WHEN** una infantería ataca a un enemigo vecino
- **THEN** su figura se adelanta hacia el objetivo y vuelve a su casilla

#### Scenario: Disparo
- **WHEN** un tirador o la artillería atacan a distancia
- **THEN** aparecen un fogonazo y humo junto al atacante, sin que su figura se desplace

### Requirement: Daño y número flotante
Al recibir el golpe, el objetivo SHALL destellar en blanco y sacudirse, y su barra de vida MUST mostrar la vida nueva. Sobre él MUST aparecer el daño como número (por ejemplo `-4`), que sube y se desvanece en menos de un segundo y medio. El número MUST verse aunque llegue otro estado mientras se desvanece.

#### Scenario: Golpe
- **WHEN** un ataque hace 4 de daño a una unidad que sobrevive
- **THEN** la unidad destella y se sacude, su barra baja y aparece `-4` sobre ella

#### Scenario: Estado nuevo mientras sube el número
- **WHEN** el jugador hace otra acción mientras el número de daño anterior sigue visible
- **THEN** el número termina de desvanecerse y la nueva acción se anima

### Requirement: Animación de muerte
Cuando un ataque elimina a su objetivo, el renderizador SHALL mantener su figura después del golpe para que parpadee y se desvanezca, y luego retirarla. Las figuras que desaparecen sin un ataque que las elimine, como al reiniciar, MUST retirarse sin animación.

#### Scenario: Unidad eliminada
- **WHEN** un ataque deja al objetivo con 0 HP
- **THEN** su figura recibe el golpe, muestra el número de daño, parpadea, se desvanece y deja la casilla vacía

### Requirement: Duración y reducir movimiento
La animación de una acción, sin contar el número flotante, SHALL durar como máximo 850 ms. Un estado nuevo MUST terminar al instante las animaciones en curso de la acción anterior, salvo los números flotantes. Con "reducir movimiento", el renderizador MUST NOT desplazar figuras ni números: el destello, el número y el desvanecimiento se muestran en su sitio.

#### Scenario: Reducir movimiento en un ataque letal
- **WHEN** el sistema pide reducir el movimiento y un ataque elimina al objetivo
- **THEN** el atacante no embiste, el objetivo no se sacude, el número aparece sin subir y la figura se desvanece sin parpadear
