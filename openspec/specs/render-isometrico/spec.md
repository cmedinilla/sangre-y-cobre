# render-isometrico Specification

## Purpose

Define cómo se dibuja el tablero en vista isométrica con PixiJS, separado de las reglas del juego. Implementado en `src/render/PixiCanvas.js`, `src/render/iso.js` y `src/board/IsoBoard.jsx`.

## Requirements

### Requirement: Separación de responsabilidades
El renderizador SHALL limitarse a dibujar el estado que recibe (`G`, casillas alcanzables, objetivos y casilla seleccionada) y a emitir eventos de clic, cursor y cancelación. MUST NOT importar reglas ni modificar el estado del juego.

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
Cuando una unidad cambia de casilla entre un estado y el siguiente, el renderizador SHALL deslizar su figura en línea recta de la casilla de origen a la de destino en no más de medio segundo, y al terminar MUST quedar pintada según su profundidad. Si el sistema pide reducir el movimiento, la figura MUST colocarse directamente en el destino. Las unidades nuevas MUST aparecer en su casilla sin desplazamiento.

#### Scenario: Movimiento de una unidad
- **WHEN** una unidad, del bando que sea, se mueve a otra casilla
- **THEN** su figura se desliza desde la casilla de origen y termina sobre la casilla de destino, pintada según su profundidad

#### Scenario: Reducir movimiento
- **WHEN** el sistema tiene activada la preferencia de reducir movimiento y una unidad se mueve
- **THEN** la figura aparece directamente en la casilla de destino

#### Scenario: Nuevo estado durante el desplazamiento
- **WHEN** llega un estado nuevo mientras una figura todavía se desliza
- **THEN** la figura termina en la casilla que indica el estado más reciente

#### Scenario: Unidades nuevas
- **WHEN** empieza la partida o se reinicia
- **THEN** cada figura aparece directamente en su casilla, sin desplazarse
