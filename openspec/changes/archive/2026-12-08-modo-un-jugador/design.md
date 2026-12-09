# Design

## Context

- `App.jsx` crea un cliente de boardgame.io sin `playerID`: el tablero despacha los moves del jugador en turno, así que hoy dos personas se turnan en la misma pantalla.
- `Board.jsx` guarda el estado de la UI (`selectedId`, `dialog`, `started`) con `useState`; el informe se abre al empezar y "Jugar de nuevo" llama a `reset()`.
- `src/game/ai.js` expone `chooseAction(G, playerID)` → `{ unitId, moveTo, targetId }` y `unitOptions(G, unitId)`; es pura y determinista (spec `ia-enemiga`).
- No hay librería de pruebas de componentes React: la lógica que se prueba tiene que vivir en `src/game`.

## Goals / Non-Goals

**Goals:**
- Que la IA juegue por el mismo camino que el humano (los moves del cliente), sin tocar reglas ni `ChapultepecGame.js`.
- Que la lógica de "qué move toca ahora" sea pura y esté probada; el componente solo la despacha.
- Dejar un punto claro donde la siguiente tarea de M3 meta el retraso y las animaciones.

**Non-Goals:**
- Bots de boardgame.io, multijugador en red o un cliente por bando.
- Persistir el modo elegido.

## Decisions

### El modo es estado de la UI, no de `G`
`Board.jsx` guarda `mode`: `null` (sin elegir), `{ ai: '1' }` (humano México), `{ ai: '0' }` (humano EEUU) o `{ ai: null }` (dos jugadores). Reemplaza a `started` (`started` = `mode !== null`).

- *Por qué:* el modo no afecta las reglas ni la victoria; meterlo en `G` obligaría a un move nuevo y a cambiar `setup`. "Jugar de nuevo" hace `reset()` y `setMode(null)`.
- *Alternativa descartada:* `Local({ bots })` de boardgame.io con un cliente por `playerID`. Sus bots esperan `ai.enumerate` o una clase `Bot` propia, obligan a recrear el cliente al cambiar de bando y saltan el tablero, lo que complica la tarea de animación.

### `nextAIMove(G, playerID)` en `src/game/ai.js`
Función pura que devuelve el siguiente move como `{ move: 'moveUnit' | 'attack' | 'wait', args: [...] }`, o `null` si no queda unidad sin actuar:

1. Si alguna unidad del bando tiene `hasMoved` y no `hasActed`, la mejor opción de `unitOptions` para esa unidad (solo puede atacar desde su casilla o esperar) → `attack` o `wait`.
2. Si no, `chooseAction`: con `moveTo` → `moveUnit`; sin `moveTo` → `attack` o `wait`.

Al recalcular tras el `moveUnit`, el ataque se decide sobre el estado real (p. ej. si el objetivo ya cayó). Garantiza el requisito "Acción completa por unidad" y que cada llamada avanza el estado (cada move marca `hasMoved` o `hasActed`), así que el turno siempre termina.

### Un efecto despacha un move por cada estado nuevo
En `Board.jsx`, `aiTurn = mode?.ai === ctx.currentPlayer && !ctx.gameover`. Un `useEffect` que depende de `G`, `ctx` y `mode`: si `aiTurn` y no hay un diálogo de inicio abierto, programa con `setTimeout(…, 0)` el despacho de `nextAIMove(G, ctx.currentPlayer)`, y su limpieza cancela el timeout. Cada move produce un estado nuevo, el efecto vuelve a correr y despacha el siguiente; cuando `endIf` del turno pasa el turno al humano, `aiTurn` es falso y se detiene. Si `nextAIMove` devuelve `null` con el turno aún en la IA, despacha `events.endTurn()` como salvaguarda.

- *Por qué el timeout:* deja que React pinte cada estado intermedio y evita despachar dentro del render; con `StrictMode` la limpieza cancela el despacho duplicado del doble montaje. La siguiente tarea de M3 cambia ese `0` por un retraso y animaciones.
- Los moves de la IA no deben depender de diálogos abiertos después de empezar: consultar el informe o la historia no pausa a la IA (pausar es parte del menú de pausa de M4).

### Entrada del humano
`humanTurn = mode !== null && mode.ai !== ctx.currentPlayer`. `handleCellClick`, la selección (`selected` es `null` fuera de `humanTurn`), "Esperar" y "Fin de turno" respetan `humanTurn`. El banner del encabezado agrega "IA jugando…" en el turno de la IA. El panel "Objetivo" usa `mode.ai !== null ? otroBando(mode.ai) : ctx.currentPlayer`.

### Informe con elección de modo
Antes de empezar, el `Modal` del informe se abre sin `onClose` (no se cierra con Escape, como el epílogo) y sus acciones son tres botones: "Defender como México", "Atacar como EEUU" y "Dos jugadores". Una vez empezada la partida conserva el botón "Volver" y `onClose`. Los textos de los botones van en `BRIEFING` de `src/content/historia.js`.

## Risks / Trade-offs

- [Si un move de la IA fuera rechazado, el estado no cambia, el efecto no vuelve a correr y la partida se queda en el turno de la IA] → La prueba de partida completa despachando solo con `nextAIMove` cubre que todos sus moves sean legales; además, en desarrollo se registra en consola el move rechazado de boardgame.io.
- [Sin retraso, el turno de la IA ocurre de golpe y el jugador no ve qué pasó] → Aceptado en este cambio; el registro de combate muestra las acciones y la tercera tarea de M3 agrega retraso y animación.
- [El panel de depuración de boardgame.io (solo en desarrollo) permite despachar moves por la IA] → Solo afecta a desarrollo; no se bloquea.
