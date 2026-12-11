## Context

- `src/App.jsx` monta `Client` de `boardgame.io/react`. El tablero solo recibe `G`, `ctx`, `moves`, `events` y `reset`; no hay forma pública de leer el estado completo del cliente (`plugins`, `_stateID`) ni de sustituirlo.
- La ronda no vive en `G`: sale de `ctx.turn` (`currentRound(ctx) = ceil(turn / 2)`), igual que el bando en turno (`ctx.currentPlayer`). Restaurar solo `G` no basta.
- El juego es determinista (sin `random`), y `G` es JSON puro: unos pocos KB con el registro de 30 entradas.
- El modo (`mode = { ai }`) vive en el estado de React de `Board.jsx`, no en el cliente.
- El renderizador y `useGameAudio` animan y hacen sonar `G.lastAction` cuando su `id` cambia, y `useGameAudio` suena el aviso de turno si `ctx.turn` sube y el de escala si crecen las escalas, siempre que haya modo (`playing`).
- Las preferencias ya se guardan con el patrón de `speedStorage.js` / `tutorialStorage.js`: clave `sangre-y-bronce:*`, `try/catch`, sin almacenamiento todo sigue funcionando.
- El panel de depuración de boardgame.io 0.50 ya guarda y restaura partidas así: `client.getState()` y `client.store.dispatch({ type: 'SYNC', state, initialState })`.

## Goals / Non-Goals

**Goals:**
- Guardar el estado completo (`G`, `ctx`, `plugins`, `_stateID`) y el modo tras cada cambio, y restaurarlo idéntico.
- Restaurar sin animaciones ni sonidos espurios.
- Lógica de guardado pura y probada; `src/game` no cambia.

**Non-Goals:**
- Ranuras múltiples, guardado manual, migración entre versiones del formato, progreso del tutorial (ver proposal).

## Decisions

### 1. Envoltorio propio sobre el cliente de `boardgame.io/client`
Nuevo `src/board/GameClient.jsx`: crea una vez `Client({ game: ChapultepecGame, numPlayers: 2, debug })` de `boardgame.io/client`, llama a `start()`/`stop()` en un efecto, se suscribe con `subscribe` y guarda el estado en React. Pinta `ChapultepecBoard` con las mismas props que hoy (`G`, `ctx`, `moves`, `events`, `reset`) más:

- `savedGame`: resumen del guardado (`{ round, ai }`) o `null`, para el título.
- `persistGame(mode)`: guarda `client.getState()` con el modo.
- `resumeGame()`: lee el guardado, lo valida, lo aplica con `SYNC` y devuelve su modo (o `null` si no sirve).
- `discardGame()`: borra el guardado.

`App.jsx` exporta este componente. El panel de depuración sigue saliendo en desarrollo porque lo monta el cliente de `boardgame.io/client` (el de React hacía lo mismo por dentro).

Alternativas descartadas:
- **`ref` al `Client` de React** y `ref.current.client.store`: menos código, pero depende de dos detalles internos (la instancia y su campo `client`) en vez de uno.
- **`Local({ persist: true })` de `boardgame.io/multiplayer`**: es la persistencia oficial, pero exige un `playerID` por cliente; el modo de dos jugadores y la IA mueven con el jugador en turno desde un solo cliente, y habría que cambiar de `playerID` en cada turno.
- **Guardar la lista de moves y repetirla**: solo usa API pública, pero restaurar 300–500 moves desde el tablero dispararía renders, animaciones y sonidos que habría que silenciar uno a uno.
- **Que `setup` acepte un estado guardado**: no restaura `ctx.turn`; obligaría a mover la ronda y el orden de turnos a `G`.

### 2. Restaurar con `SYNC` y conservar el `initialState` limpio
`resumeGame` despacha `{ type: 'SYNC', state, initialState: client.initialState }`. Pasar el `initialState` actual (la partida nueva) hace que `reset()` —«Reiniciar batalla», «Revancha», «Salir al menú»— siga volviendo a la ronda 1 y no al punto guardado. El estado se completa con `_undo: []`, `_redo: []`, `deltalog: []`, como hace el panel de depuración.

Como `SYNC` es interno, `boardgame.io` se fija a `0.50.2` exacto en `package.json` y una prueba de `GameClient`/`saveStorage` con el cliente real (sin DOM: `Client` de `boardgame.io/client` funciona en Node) comprueba que tras restaurar `ctx.turn`, `ctx.currentPlayer` y `G` coinciden y que un move posterior se aplica. Si una actualización lo rompe, falla la prueba y no la partida.

### 3. Formato y validación en `src/board/saveStorage.js`
Clave `sangre-y-bronce:partida`. Contenido:

```json
{ "version": 1, "map": { "width": 12, "height": 16 }, "mode": { "ai": "1" },
  "state": { "G": {…}, "ctx": {…}, "plugins": {…}, "_stateID": 42 } }
```

Funciones puras y probadas: `serializeSave(state, mode)` y `parseSave(text, map)` (devuelve `{ state, mode, round }` o `null`). `parseSave` rechaza: JSON inválido, `version` distinta, mapa de otras dimensiones, `ctx.gameover` presente, `mode.ai` fuera de `'0' | '1' | null`, falta de `G.units`/`G.cells`/`ctx.turn`. Envoltorios con `localStorage`: `loadSave()` (si `parseSave` da `null`, borra la clave), `writeSave()`, `clearSave()`, todos en `try/catch` como `speedStorage.js`.

Se guarda `G` tal cual; al **restaurar** se pone `G.lastAction = null`. Así, para el renderizador y el audio la partida restaurada es como un reinicio: figuras colocadas sin animar y ningún efecto. La siguiente acción tendrá `id` 1, que ambos tratan como nueva.

### 4. Cuándo se guarda y se borra (`Board.jsx`)
Un efecto sobre `[G, ctx, mode]`:
- con `mode !== null` y sin `ctx.gameover` → `persistGame(mode)`;
- con `ctx.gameover` y `mode !== null` → `discardGame()`.

Consecuencias: «Nueva partida» no toca el guardado hasta que se elige modo (el primer estado con modo lo sustituye); volver del informe lo conserva; `restartBattle` hace `reset()` y el efecto guarda la ronda 1; `exitToTitle` hace `reset()` y quita el modo en el mismo render, así que no guarda nada y conserva el último guardado. El estado de la IA a medio anunciar no se guarda: al continuar, la IA vuelve a pedir su acción.

### 5. «Continuar» sin sonidos: la batalla que empieza no suena
Si el modo se activa en el mismo render que el estado restaurado, `useGameAudio` vería subir `ctx.turn` y las escalas con `playing` verdadero y sonarían el aviso de turno y el de escala. En vez de restaurar en dos pasos (un efecto que pusiera el modo en el render siguiente, que además rechaza la regla `react-hooks/set-state-in-effect`), `useGameAudio` recuerda si ya había batalla en el render anterior (`seen.current.playing`, que actualiza su último efecto): en el render en que la batalla empieza —nueva o continuada— toma el estado como visto y no suenan acciones, turno ni escalas. Para una batalla nueva no cambia nada (el estado inicial no tiene nada que sonar).

Así `handleTitle('continuar')` llama a `resumeGame()` y, si devuelve un modo, lo pone en el mismo handler, reinicia tutorial, selección y salto de turno y cierra el título. Suena la música del bando en turno. Si `resumeGame()` devuelve `null` (guardado corrupto entre medias), el título se queda y «Continuar» desaparece.

### 6. Textos
`TITLE.options` gana `continuar: 'Continuar'`; `TitleScreen` recibe `savedGame` y, si existe, añade «Continuar» primero con un detalle de ronda y modo (p. ej. «Ronda 5 · México contra la IA», «Ronda 5 · dos jugadores»), con los nombres de `PLAYER_NAMES`. La confirmación de «Salir al menú» pasa a «La partida queda guardada; podrás continuarla desde el título.».

## Risks / Trade-offs

- **API interna de boardgame.io** (`client.store`, `SYNC`) → versión fijada y prueba con el cliente real; si boardgame.io cambia, la alternativa es repetir moves (decisión 1).
- **Guardar en cada estado** escribe unos KB en `localStorage` varias veces por segundo durante el salto de turno de la IA → coste despreciable; si se notara, se puede guardar solo cuando cambie `G.lastAction?.id` o `ctx.turn`.
- **Cambios de reglas o de mapa entre versiones** pueden dejar guardados incoherentes con las mismas dimensiones → subir `version` del formato cuando cambie la forma de `G` o el mapa; se documenta en `AGENTS.md`.
- **«Nueva partida» sin confirmación** borra el guardado anterior al elegir modo → aceptado para la demo (es una sola batalla); si molesta, se añade una confirmación en otro cambio.
- **Tutorial repetido** al continuar en las rondas 1–3 → aceptado; guardar su progreso queda fuera de alcance.
- **Varias pestañas** escriben la misma clave; gana la última → aceptado.
