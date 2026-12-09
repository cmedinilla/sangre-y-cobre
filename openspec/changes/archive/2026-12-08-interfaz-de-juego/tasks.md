# Tasks

## 1. Reglas: desglose y mejor ataque

- [x] 1.1 Agregar `damageBreakdown(G, attackerId, targetId)` a `src/game/rules.js` y reescribir `computeDamage` sobre él; pruebas en `src/game/rules.test.js` con `makeState()`: término de altura (+1/0/−1), cobertura del bosque, mínimo de 1 con los términos intactos, y que `total` coincide con `computeDamage` para todos los pares atacables del mapa de Chapultepec con unidades recolocadas; `npm test` en verde.
- [x] 1.2 Extraer `withUnitAt(G, unitId, cell)` en `rules.js`, usarlo en `src/game/ai.js` donde hoy se arma el estado hipotético, y agregar `bestAttackFrom(G, unitId, targetId)`; pruebas para los escenarios del spec "Pronóstico tras moverse" (enemigo a tres casillas, inalcanzable, artillería, unidad ya movida, objetivo ya a tiro → `null`) y el desempate por daño y luego por pasos; `npm test` en verde, incluidas las pruebas de la IA sin cambios.

## 2. Registro estructurado

- [x] 2.1 Cambiar `log` en `src/game/ChapultepecGame.js` a entradas `{ id, kind, player, text }` en `turn.onBegin`, `attack` y `moveUnit`, con los mismos textos; pruebas en `src/game/ChapultepecGame.test.js`: tipo, bando y texto de una ronda, un ataque, una caída y una escala, e `id` creciente que no se repite al pasar de 30 entradas; `npm test` en verde.

## 3. Componentes del panel

- [x] 3.1 Crear `src/board/UnitPanel.jsx` (estado de la unidad, casilla con altura y cobertura, nota de alcance desde la altura) y usarlo en `Board.jsx` en lugar del panel en línea; verificar en `npm run dev` los escenarios "Estado de la unidad" y "Alcance desde la altura".
- [x] 3.2 Crear `src/board/Forecast.jsx` con total, desglose de `damageBreakdown`, "HP antes → después" y "(eliminado)", para el pronóstico del jugador y el del anuncio de la IA; verificar en `npm run dev` "Desglose del pronóstico" (desde más alto contra el bosque) y "Pronóstico letal", y que el total coincide con el `-N` del registro tras atacar.
- [x] 3.3 Pronóstico tras moverse: en `Board.jsx`, con una unidad sin mover seleccionada y el cursor sobre un enemigo, usar `bestAttackFrom` para el pronóstico ("Tras moverse") y pasar `previewPosition`; en `IsoBoard.jsx` y `src/render/PixiCanvas.js`, dibujar la casilla de vista previa con `HIGHLIGHT.preview` y quitarla al salir. Verificar en `npm run dev` los tres escenarios del spec.

## 4. Turno y registro en pantalla

- [x] 4.1 Crear `src/board/TurnBanner.jsx` con "Por actuar N/M" y `src/board/TurnToast.jsx` (aviso al empezar cada turno, 1,4 s, sin capturar el ratón, sin desplazarse con `prefers-reduced-motion`); verificar en `npm run dev` jugando como México: el aviso aparece en cada cambio de turno, no en el informe inicial, y el contador baja al actuar.
- [x] 4.2 Crear `src/board/CombatLog.jsx` con colores por bando, separadores de ronda, caídas y escalas destacadas, `key={entry.id}` y tolerancia a entradas de texto antiguas; verificar en `npm run dev` una partida hasta pasar las 30 entradas sin saltos en la lista.

## 5. Cierre

- [x] 5.1 Actualizar `AGENTS.md` (forma de `G.log`, `damageBreakdown`, `bestAttackFrom`, `previewPosition`, componentes nuevos de `src/board/`), `BRIEFING.controls` en `src/content/historia.js` si hace falta mencionar el pronóstico tras moverse, y en `ROADMAP.md` reescribir el ejemplo "70% / 4 de daño" y marcar `[x]` "Interfaz de juego en React" con sus cuatro subtareas; verificar leyendo el diff.
- [x] 5.2 Revisar el flujo completo en el navegador con `npm run dev` y con `npm run build && npx vite preview`: una partida como México hasta el epílogo, sin errores en consola. A 1280 px el panel pasa debajo del tablero (tablero de 944 px + panel de 320 px); ya pasaba antes de este cambio y queda como tarea aparte en el ROADMAP.
- [x] 5.3 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [x] 5.4 Archivar el cambio con `openspec-archive-change` (modifica "Panel de unidad y pronóstico" y agrega tres requisitos en `interaccion-del-tablero`; agrega "Desglose del daño" en `combate`; modifica "Separación de responsabilidades" y agrega "Casilla de vista previa" en `render-isometrico`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
