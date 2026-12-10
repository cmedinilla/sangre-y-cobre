# render-isometrico Specification

## Purpose

Define cómo se dibuja el tablero en vista isométrica con PixiJS, separado de las reglas del juego. Implementado en `src/render/PixiCanvas.js`, `src/render/iso.js` y `src/board/IsoBoard.jsx`.

## Requirements

### Requirement: Separación de responsabilidades
El renderizador SHALL limitarse a dibujar el estado que recibe (`G`, casillas alcanzables, objetivos, casilla seleccionada y casilla de vista previa) y a emitir eventos de clic, cursor y cancelación. MUST NOT importar reglas ni modificar el estado del juego.

#### Scenario: Clic en una casilla
- **WHEN** el jugador hace clic en una casilla
- **THEN** el renderizador avisa el índice al tablero de React, que decide qué hacer

### Requirement: Proyección isométrica con altura
Cada casilla SHALL dibujarse como un prisma con rombo de 64 × 32 px, elevado 14 px por nivel de altura (los muros, 18 px más). La casilla (0, 0) MUST quedar al fondo, de modo que el Castillo se vea arriba y EEUU llegue desde el frente. Las casillas más altas SHALL verse más claras.

#### Scenario: Pintado en orden
- **WHEN** se dibujan casillas y unidades
- **THEN** lo que está más al fondo se pinta primero y las unidades van sobre su casilla

### Requirement: Selección por casilla visible
El clic SHALL resolverse con el contorno completo de cada prisma, de modo que la casilla visible más al frente reciba el clic. El peñasco MUST NOT ser clicable.

#### Scenario: Casillas elevadas
- **WHEN** el jugador hace clic en la cara lateral de una casilla alta
- **THEN** se selecciona esa casilla y no la que está detrás

### Requirement: Ciclo de vida seguro
El renderizador SHALL crear un único lienzo por tablero y liberarlo al desmontarse, también cuando React monta y desmonta dos veces en modo estricto.

#### Scenario: Modo estricto
- **WHEN** el componente se monta, desmonta y vuelve a montar antes de terminar de iniciar Pixi
- **THEN** queda un solo lienzo en la página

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

### Requirement: Casilla de vista previa
Cuando recibe una casilla de vista previa, el renderizador SHALL marcarla con un contorno distinto del de la selección, los objetivos y las casillas alcanzables, y MUST quitar la marca cuando deja de recibirla.

#### Scenario: Pronóstico tras moverse
- **WHEN** el tablero de React pasa una casilla de vista previa
- **THEN** esa casilla se ve marcada hasta que el cursor deja al enemigo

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
