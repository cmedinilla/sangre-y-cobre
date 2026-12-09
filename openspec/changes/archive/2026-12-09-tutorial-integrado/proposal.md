# Proposal

## Why

La demo se juega sin nadie que la explique: el informe de misión resume los controles en una lista, pero quien llega desde la página de Kickstarter suele cerrarlo y empezar a hacer clic. Las primeras rondas son donde se decide si entiende el juego (seleccionar, mover, atacar, terminar el turno) y lo que lo hace distinto (escalas, altura y cobertura, artillería, la condición de victoria de cada bando). Este cambio avanza la tarea **"Tutorial integrado en los primeros 2–3 turnos"** del hito **M4 — Presentación** de `ROADMAP.md`.

## What Changes

- **Consejos contextuales** en una ventana del panel lateral durante las rondas 1 a 3, en el turno del jugador humano. Muestra un consejo a la vez y pasa al siguiente cuando el jugador hace lo que pide (seleccionar una unidad, moverla, atacar o esperar, terminar el turno) o pulsa «Entendido» en los consejos que solo informan. No bloquea nada: el jugador puede hacer cualquier otra jugada.
- **Por bando.** Los cuatro consejos básicos son comunes; después, EEUU aprende las escalas, el pronóstico tras moverse y su objetivo, y México la cobertura y la altura, la artillería y su objetivo. En dos jugadores cada bando lleva su propio progreso y los consejos siguen al bando en turno. En el turno de la IA no se muestra.
- **Activar y desactivar.** Una opción «Tutorial» en el informe inicial, activada por defecto la primera vez. La ventana del consejo tiene «Cerrar tutorial». La elección se recuerda en `localStorage`. «Jugar de nuevo» reinicia el progreso.
- La lógica del tutorial (qué consejo toca, cuándo se completa) es pura y probada; los textos viven en `src/content/`.

## Capabilities

### New Capabilities
- `tutorial`: consejos contextuales de las primeras rondas, su orden por bando, cómo se completan y cómo se activan, desactivan y recuerdan.

### Modified Capabilities
<!-- Ninguna: el informe solo gana una opción; "Elección de modo" de modo-de-juego no cambia de comportamiento. -->

## Fuera de alcance

- Lección guiada que bloquee clics o fuerce jugadas, o un escenario de práctica distinto de Chapultepec.
- Flechas o resaltados nuevos en el tablero para señalar el consejo (se usan los resaltados que ya existen).
- Consejos después de la ronda 3, o sobre la IA del rival.
- Guardar la partida en `localStorage` (otra tarea, M5): solo se guarda la preferencia del tutorial.
- Voz, audio o animaciones propias del tutorial.

## Impact

- Nuevos: `src/content/tutorial.js` (textos), `src/board/tutorial.js` y `tutorial.test.js` (lógica pura), `src/board/TutorialTip.jsx` (ventana del consejo).
- `src/board/Board.jsx`: estado del tutorial, avisos de lo que hace el jugador y la opción en el informe; `Board.css`.
- `AGENTS.md` (estructura y convención del tutorial), `ROADMAP.md`.
- Sin cambios en `src/game` ni en el renderizador. Sin dependencias nuevas.
