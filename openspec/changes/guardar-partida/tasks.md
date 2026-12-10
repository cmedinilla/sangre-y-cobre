# Tasks

## 1. Formato del guardado

- [x] 1.1 Crear `src/board/saveStorage.js` con la clave `sangre-y-bronce:partida`, `SAVE_VERSION = 1`, `serializeSave(state, mode)` y `parseSave(text, map)` puros (devuelve `{ state, mode, round }` o `null`), y `loadSave()` / `writeSave()` / `clearSave()` sobre `localStorage` con `try/catch` (como `speedStorage.js`); `loadSave()` borra la clave si el guardado no sirve
- [x] 1.2 Pruebas en `src/board/saveStorage.test.js`: ida y vuelta conserva `G`, `ctx`, `plugins`, `_stateID` y el modo (México, EEUU, dos jugadores); `parseSave` rechaza JSON inválido, otra versión, otro mapa, partida terminada y `mode.ai` desconocido; sin `localStorage` o si lanza, todo devuelve `null` sin errores y `loadSave()` borra un guardado inválido

## 2. Cliente propio de boardgame.io

- [x] 2.1 Fijar `boardgame.io` a `0.50.2` exacto en `package.json` (y `package-lock.json` con `npm install`)
- [x] 2.2 Crear `src/board/GameClient.jsx`: crea una vez el `Client` de `boardgame.io/client` (`numPlayers: 2`, `debug` solo en desarrollo), `start()`/`stop()` en un efecto, se suscribe y pinta `ChapultepecBoard` con `G`, `ctx`, `moves`, `events`, `reset` más `savedGame`, `persistGame(mode)`, `resumeGame()` y `discardGame()`
- [x] 2.3 Separar la restauración en una función pura y probada (p. ej. `restoreState(client, saved)` en `saveStorage.js` o junto a `GameClient`): `SYNC` con el `initialState` actual, `_undo`/`_redo`/`deltalog` vacíos y `G.lastAction = null`
- [x] 2.4 Prueba con el `Client` real (sin DOM): tras jugar un turno, guardar y restaurar en otro cliente coinciden `ctx.turn`, `ctx.currentPlayer` y `G` (salvo `lastAction`, que queda `null`); un move posterior se aplica; `reset()` vuelve a la ronda 1
- [x] 2.5 Cambiar `src/App.jsx` para que use `GameClient` y comprobar que en `npm run dev` sigue apareciendo el panel de depuración

## 3. Guardar, continuar y borrar en el tablero

- [x] 3.1 En `Board.jsx`, efecto sobre `G`, `ctx` y `mode`: con modo y sin `ctx.gameover`, `persistGame(mode)`; con modo y `ctx.gameover`, `discardGame()`
- [x] 3.2 «Continuar»: `handleTitle('continuar')` llama a `resumeGame()` y, con el modo devuelto, lo pone en el mismo handler y reinicia tutorial, selección y salto de turno y cierra el título; `useGameAudio` no suena acciones, turno ni escalas en el render en que empieza la batalla; si `resumeGame()` da `null`, el título sigue sin «Continuar»
- [x] 3.3 `exitToTitle` deja de descartar la partida (no borra el guardado); actualizar su comentario y el texto de la confirmación de «Salir al menú»
- [x] 3.4 `TITLE.options.continuar` y textos del detalle de ronda y modo en `src/content/historia.js`; `TitleScreen` recibe `savedGame` y muestra «Continuar» primero solo si existe
- [x] 3.5 Si la lógica del detalle de «Continuar» (ronda y modo a texto) no es trivial, ponerla en una función pura con prueba (p. ej. en `battleSummary.js` o `saveStorage.js`)

## 4. Comprobación en el navegador

- [x] 4.1 En `npm run dev`: jugar contra la IA, recargar, «Continuar» → misma ronda, mismo bando, mismo registro, sin animación ni sonido de la última acción ni aviso de turno, con la música del bando en turno
- [x] 4.2 Recargar a mitad del turno de la IA y continuar → la IA sigue su turno; probar también con «Saltar turno» activo
- [x] 4.3 «Salir al menú» → «Continuar» aparece y funciona; «Nueva partida» → «Volver al menú» conserva el guardado; elegir modo lo sustituye; «Reiniciar batalla» vuelve a la ronda 1 y la guarda
- [x] 4.4 Terminar una batalla → el título ya no ofrece «Continuar»; con un valor corrupto en `sangre-y-bronce:partida` el título no lo ofrece y la clave desaparece

## 5. Documentación y verificación

- [x] 5.1 Actualizar `AGENTS.md`: `GameClient.jsx` y `saveStorage.js` en la estructura, el guardado en el flujo de ventanas (`exitToTitle` ya no descarta), y la regla de subir `SAVE_VERSION` si cambia la forma de `G` o el mapa
- [x] 5.2 `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` en verde
- [x] 5.3 Marcar «Guardar la partida en `localStorage`» en `ROADMAP.md` (M5)
- [ ] 5.4 Archivar el cambio con `openspec-archive-change` (crea la capacidad `guardado-de-partida` y modifica "Pantalla de título" y "Reiniciar y salir con confirmación" en `menus-y-pantallas`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
