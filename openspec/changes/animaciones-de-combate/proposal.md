# Proposal

## Why

Hoy el tablero solo desliza a una unidad en línea recta cuando cambia de casilla (`render-isometrico`, "Desplazamiento animado de unidades"). Un ataque no se ve: la barra de vida del objetivo baja de golpe y, si cae, su figura desaparece en el mismo fotograma. Ni el jugador ni quien ve la demo de Kickstarter saben quién disparó, cuánto daño hizo ni quién murió sin leer el registro. Este cambio cubre la tarea **"Animaciones de mover, atacar, recibir daño y morir; números flotantes de daño"** del hito **M4 — Presentación** del `ROADMAP.md`.

## What Changes

- **Última acción en el estado.** Los moves `moveUnit`, `attack` y `wait` registran en `G.lastAction` qué pasó: la ruta recorrida, el atacante y el objetivo, el daño y si lo eliminó. Cada acción lleva un número que la distingue de la anterior. Es la fuente de verdad de las animaciones: el renderizador no adivina comparando estados ni calcula rutas.
- **Ruta del movimiento.** Nueva función pura en `src/game/rules.js` que devuelve el camino más barato hasta una casilla alcanzable, con el mismo costo que `reachableCells`.
- **Animaciones procedurales**, sin cuadros nuevos de pixel art:
  - **Mover:** la figura recorre la ruta casilla por casilla con un pequeño salto en cada paso, en lugar de la línea recta actual.
  - **Atacar:** cuerpo a cuerpo (alcance 1), la figura embiste hacia el objetivo y vuelve; a distancia, fogonazo y humo en el arma, más grandes en la artillería.
  - **Recibir daño:** el objetivo destella en blanco y se sacude; un número flotante con el daño (`-4`) sube y se desvanece sobre él.
  - **Morir:** la figura parpadea y se desvanece antes de retirarse, en lugar de desaparecer al instante.
- **"Reducir movimiento"** del sistema: sin desplazamientos (ni ruta, ni embestida, ni sacudida, ni subida del número); el número de daño aparece y se desvanece en su sitio y la unidad caída se desvanece sin parpadear.
- **Ritmo de la IA:** la pausa tras cada acción de la IA dura al menos lo que su animación, para que el siguiente anuncio no tape la anterior.

## Capabilities

### New Capabilities
<!-- Ninguna -->

### Modified Capabilities
- `movimiento`: nuevo requisito "Ruta del movimiento" (el camino más barato hasta la casilla de destino, que el move registra).
- `combate`: nuevo requisito "Registro de la última acción" (`G.lastAction` con tipo, unidad, ruta u objetivo, daño y eliminación).
- `render-isometrico`: el requisito "Desplazamiento animado de unidades" pasa de línea recta a recorrer la ruta; nuevos requisitos de animación de ataque, daño con número flotante y muerte, y su versión con "reducir movimiento".
- `modo-de-juego`: nuevo requisito "Esperar a las animaciones" en el turno de la IA.

## Fuera de alcance

- Cuadros de pixel art nuevos (reposo, caminar, disparar, recibir daño, caer) y orientación de las figuras: siguen pendientes en `docs/ART_DIRECTION.md`. Este cambio usa transformaciones y efectos sobre los sprites actuales.
- Proyectiles visibles (bala o bala de cañón en vuelo) y animación de la escala al colocarse en un muro.
- Sonido de mosquete y cañón (tarea "Audio" de M4).
- Bloquear la entrada del jugador mientras se anima su propia acción: un estado nuevo termina al instante las animaciones en curso.
- Cambios en el balance, el daño o las decisiones de la IA.

## Impact

- `src/game/rules.js`, `src/game/ChapultepecGame.js` y sus pruebas (`rules.test.js`, `ChapultepecGame.test.js`): función de ruta y `G.lastAction`. Cambia la forma del estado: `G` gana un campo `lastAction` (en `null` al empezar).
- `src/render/PixiCanvas.js`: animaciones por acción, efectos (fogonazo, humo, número flotante) y retiro diferido de las unidades caídas.
- Nuevo `src/render/animations.js` (puro): duraciones y curvas de cada animación, probado en `animations.test.js`; lo usan el renderizador y `Board.jsx`.
- `src/board/Board.jsx`: pausa tras cada acción de la IA según la duración de su animación.
- `AGENTS.md` (forma de `G` y render), `docs/ART_DIRECTION.md` (efectos y lo que sigue pendiente) y `ROADMAP.md`.
- Sin dependencias nuevas.
