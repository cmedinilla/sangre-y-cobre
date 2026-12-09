# Tasks

## 1. Anuncio de la acción (lógica pura)

- [x] 1.1 Agregar `describeAIMove(G, next)` a `src/game/ai.js` (devuelve `{ unitId, position, moveTo, targetId }` para `moveUnit`, `attack` y `wait`, o `null` si `next` es `null`) con pruebas en `src/game/ai.test.js` usando `makeState()`: un caso por tipo de move y que no muta `G`; pasan con `npm test`.

## 2. Ritmo y anuncio del turno de la IA

- [x] 2.1 Reemplazar en `src/board/Board.jsx` el efecto de `setTimeout(…, 0)` por las dos fases del diseño (pausa → anuncio con `nextAIMove` + `describeAIMove`; anuncio → move), con `PAUSA_INICIO_TURNO`, `DURACION_ANUNCIO` y `PAUSA_ENTRE_ACCIONES` como constantes con nombre, limpieza de timeouts y el anuncio derivado de `aiPreview` solo si `aiTurn` y se calculó para el `G` actual; verificar en `npm run dev` jugando como México que el turno de EEUU avanza acción por acción, vuelve al jugador y no hay moves duplicados en StrictMode.
- [x] 2.2 Pasar el anuncio al tablero (`selectedPosition`, `reachable = [moveTo]`, `targets = [targetId]`) y al panel (`inspected` = unidad anunciada salvo que el cursor esté sobre otra; `forecast` con `computeDamage` si hay objetivo); verificar en `npm run dev` que se ven los tres anuncios del spec (movimiento, ataque con pronóstico, espera).
- [x] 2.3 Verificar en `npm run dev` los casos de borde: un move de la IA que termina la partida abre el epílogo sin más anuncios, y "Jugar de nuevo" en medio del turno de la IA no deja anuncio ni ejecuta su move (forzar con el panel de depuración si hace falta).

## 3. Deslizamiento de unidades en el render

- [x] 3.1 En `src/render/PixiCanvas.js`, guardar la casilla de cada sprite e interpolar con `app.ticker` (ease-out, `DURACION_DESLIZAMIENTO = 220` ms) desde la posición dibujada actual hasta la nueva casilla, con `zIndex` = máximo de origen y destino durante el trayecto; unidades nuevas sin animación; quitar el callback del ticker en `destroy()`. Verificar en `npm run dev` que los movimientos del humano y de la IA se deslizan y que la figura queda bien tapada/encima al terminar subiendo y bajando del cerro.
- [x] 3.2 Respetar `prefers-reduced-motion` (colocar la figura directamente); verificar emulando la preferencia en las DevTools del navegador.

## 4. Cierre

- [x] 4.1 Actualizar la sección de UI de `AGENTS.md` (turno de la IA en fases con anuncio; deslizamiento en `IsoRenderer`) y marcar `[x]` "Retraso y animación en los turnos de la IA" de M3 en `ROADMAP.md`; verificar leyendo el diff.
- [x] 4.2 Revisar el flujo completo en el navegador con `npm run dev` y con `npm run build && npx vite preview`: una partida como México y otra como EEUU hasta el epílogo, sin errores en consola.
- [x] 4.3 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [x] 4.4 Archivar el cambio con `openspec-archive-change` (agrega "Ritmo del turno de la IA" y "Anuncio de la acción de la IA" en `modo-de-juego`; agrega "Desplazamiento animado de unidades" en `render-isometrico`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
