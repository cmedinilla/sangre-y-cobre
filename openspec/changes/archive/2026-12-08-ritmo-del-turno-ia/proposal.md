# Proposal

## Why

En un jugador, la IA despacha sus moves con `setTimeout(…, 0)` (`src/board/Board.jsx`): su turno entero ocurre en una fracción de segundo y el jugador solo ve el tablero ya cambiado, sin saber qué unidad se movió, a quién atacó ni por qué perdió HP. Este cambio cubre la tercera tarea del hito **M3 — IA enemiga** del `ROADMAP.md`: "Retraso y animación en los turnos de la IA para que se entienda qué hizo".

## What Changes

- El turno de la IA lleva ritmo: una pausa breve al empezar, y cada acción se **anuncia** antes de ejecutarse y deja una pausa después, para que el jugador pueda seguirla.
- **Anuncio** de cada acción de la IA, con los mismos resaltados que ve el humano: la unidad que va a actuar queda marcada como seleccionada y, según la acción, se resalta la casilla a la que se moverá o el enemigo que atacará. El panel muestra esa unidad y, si ataca, el pronóstico de daño.
- **Desplazamiento animado**: cuando una unidad cambia de casilla, el tablero la desliza de la casilla de origen a la de destino en lugar de hacerla saltar. Aplica a los movimientos de ambos bandos (también los del humano). Con "reducir movimiento" activado en el sistema, la unidad salta sin animación.
- Una función pura en `src/game/ai.js` describe el anuncio de un move de la IA (unidad, casilla de destino, objetivo) para que el tablero lo pinte; se prueba en `src/game/ai.test.js`.

## Capabilities

### New Capabilities
<!-- Ninguna -->

### Modified Capabilities
- `modo-de-juego`: nuevos requisitos "Ritmo del turno de la IA" (pausas al empezar el turno y antes y después de cada acción) y "Anuncio de la acción de la IA" (resaltados y panel antes de ejecutar cada move).
- `render-isometrico`: nuevo requisito de desplazamiento animado de las unidades al cambiar de casilla, con la excepción de "reducir movimiento".

## Fuera de alcance

- El resto de las animaciones de M4 (seguir la ruta casilla por casilla, atacar, recibir daño, morir) y los números flotantes de daño: quedan para "Animaciones de mover, atacar, recibir daño y morir" de **M4**. El deslizamiento de este cambio es en línea recta.
- Control de velocidad de la IA o botón para saltar su turno.
- Cambios en las decisiones de la IA (`chooseAction`), en las reglas, en los moves o en `ChapultepecGame.js`.
- Sonidos de las acciones de la IA.

## Impact

- `src/board/Board.jsx`: el efecto del turno de la IA pasa a tres fases (pausa, anuncio, ejecución); los resaltados y el panel usan el anuncio durante el turno de la IA.
- `src/render/PixiCanvas.js`: interpolación de la posición de los sprites con el ticker de Pixi, respetando `prefers-reduced-motion`.
- `src/game/ai.js` y `src/game/ai.test.js`: función pura del anuncio y sus pruebas.
- Sin dependencias nuevas.
- `ROADMAP.md`: marcar la tercera tarea de M3. `AGENTS.md`: actualizar la descripción del turno de la IA.
