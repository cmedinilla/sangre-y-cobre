# Tasks

## 1. Ruta y última acción (reglas)

- [x] 1.1 Extraer en `src/game/rules.js` la búsqueda de `reachableCells` a un auxiliar con predecesores y agregar `movePath(G, unitId, toIndex)` (ruta de menor costo o `null`); pruebas en `src/game/rules.test.js` con `makeState()` para los tres escenarios del spec "Ruta del movimiento" (rodear un obstáculo, preferir la más barata, atravesar aliados y no enemigos) y que `reachableCells` sigue pasando sus pruebas; `npm test` en verde.
- [x] 1.2 Agregar `lastAction: null` a `createInitialState` y escribir `G.lastAction` en `moveUnit` (con `path`), `attack` (`targetId`, `targetPosition`, `damage`, `killed`) y `wait`, con `id` creciente; pruebas en `src/game/ChapultepecGame.test.js` para los escenarios del spec "Registro de la última acción" (movimiento con ruta, ataque letal con el objetivo ya fuera del estado, move rechazado que no cambia la última acción); `npm test` en verde.

## 2. Tiempos de animación (lógica pura)

- [x] 2.1 Crear `src/render/animations.js` con las duraciones del diseño, `actionDuration(lastAction)` y las curvas (`easeOutCubic` movida desde `PixiCanvas.js`, `hop`, `shake` con desplazamientos enteros), y `src/render/animations.test.js`: duración de ruta por pasos, ataque con y sin eliminación (≤ 850 ms), `null` → 0, curvas en 0 y 1; `npm test` en verde.
- [x] 2.2 Agregar a `src/art/palette.js` los colores del fogonazo, el humo y el número de daño; verificar que `node scripts/render-sprites.mjs --check` sigue pasando (no cambian los sprites).

## 3. Animaciones en el renderizador

- [x] 3.1 En `src/render/PixiCanvas.js`, detectar una acción nueva por `G.lastAction.id` distinto del último visto, terminar al instante las animaciones de la acción anterior y reemplazar el deslizamiento en línea recta por el recorrido de `path` paso a paso con salto y `zIndex` por tramo; las unidades que cambian de casilla sin acción que lo explique se colocan directamente. Verificar en `npm run dev` moviendo unidades que rodean el bosque y suben la rampa, y que reiniciar con el panel de depuración no anima nada.
- [x] 3.2 Animación de ataque: embestida para alcance 1, fogonazo y humo para ataques a distancia (mayor con `heavy`), y reacción del objetivo después del golpe: destello blanco, sacudida, barra con la vida nueva y número flotante `-N` con la fuente pixel de la interfaz que sigue visible aunque llegue otro estado. Verificar en `npm run dev` un ataque de infantería, uno de tirador y uno de artillería.
- [x] 3.3 Animación de muerte: el sprite del objetivo con `killed` se conserva hasta parpadear y desvanecerse, y luego se destruye; las unidades ausentes sin `killed` se retiran al instante. Verificar en `npm run dev` eliminando una unidad y reiniciando la partida con una unidad muriendo.
- [x] 3.4 "Reducir movimiento": sin recorrido, embestida, sacudida ni subida del número; muerte sin parpadeo. Verificar emulando `prefers-reduced-motion` en las DevTools del navegador con un movimiento y un ataque letal.

## 4. Ritmo de la IA

- [x] 4.1 En `src/board/Board.jsx`, esperar `Math.max(PAUSA_ENTRE_ACCIONES, actionDuration(G.lastAction) + 120)` antes de anunciar la siguiente acción de la IA ya empezado el turno; verificar en `npm run dev` jugando como México que, tras un ataque letal de EEUU, el siguiente anuncio aparece cuando la figura ya desapareció.

## 5. Cierre

- [x] 5.1 Actualizar `AGENTS.md` (campo `lastAction` en la descripción de `G`, `movePath`, `animations.js` y las animaciones del renderizador), `docs/ART_DIRECTION.md` (efectos procedurales y lo que sigue pendiente de cuadros) y marcar `[x]` la tarea de animaciones de M4 en `ROADMAP.md`; verificar leyendo el diff.
- [x] 5.2 Revisar el flujo completo en el navegador con `npm run dev` y con `npm run build && npx vite preview`: una partida como México hasta el epílogo, sin errores en consola ni figuras fuera de su casilla.
- [x] 5.3 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [ ] 5.4 Archivar el cambio con `openspec-archive-change` (agrega requisitos en `movimiento`, `combate`, `modo-de-juego` y `render-isometrico`, y modifica "Desplazamiento animado de unidades") y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
