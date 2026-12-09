# Tasks

## 1. Siguiente move de la IA (lógica pura)

- [x] 1.1 Agregar `nextAIMove(G, playerID)` a `src/game/ai.js` (termina primero la unidad con `hasMoved` y sin `hasActed`; si no, traduce `chooseAction` a `moveUnit`, `attack` o `wait`; `null` si no quedan unidades) con pruebas en `src/game/ai.test.js`: "Mover y luego atacar" (tras un `moveUnit`, el siguiente move es de la misma unidad), `null` al terminar el turno y una partida completa en Chapultepec despachando un move a la vez sin moves rechazados; pasan con `npm test`.

## 2. Elección de modo en el informe

- [x] 2.1 Agregar a `BRIEFING` en `src/content/historia.js` los textos de los tres modos y reemplazar `started` por el estado `mode` en `src/board/Board.jsx`; el informe inicial se abre sin `onClose` con los botones "Defender como México", "Atacar como EEUU" y "Dos jugadores", y una vez empezada la partida conserva "Volver"; verificar en `npm run dev` que Escape no cierra el informe inicial y que cada botón inicia la batalla.
- [x] 2.2 "Jugar de nuevo" hace `reset()` y vuelve a `mode = null` con el informe abierto; verificar en `npm run dev` terminando una partida.

## 3. Turno de la IA y entrada del humano

- [x] 3.1 Efecto en `Board.jsx` que, en el turno de la IA y sin partida terminada, despacha `nextAIMove` con `setTimeout(…, 0)` (limpieza que cancela el timeout; `events.endTurn()` si devuelve `null`); verificar en `npm run dev` que como México la IA juega el primer turno de EEUU entero y el turno vuelve al jugador, y que en dos jugadores no actúa.
- [x] 3.2 Bloquear selección, clics, "Esperar" y "Fin de turno" fuera del turno humano, agregar "IA jugando…" al banner y mostrar en "Objetivo" el del bando humano en un jugador; verificar en `npm run dev` jugando como EEUU (clics ignorados durante el turno de México, objetivo de EEUU siempre visible).
- [x] 3.3 Revisar el flujo completo en el navegador con StrictMode (desarrollo) y con `npm run build && npx vite preview`: una partida como México y otra como EEUU hasta el epílogo, sin moves duplicados ni errores en consola.

## 4. Cierre

- [x] 4.1 Actualizar `BRIEFING.controls` si cambia cómo se juega, la sección de UI de `AGENTS.md` (modo y efecto de la IA en `Board.jsx`) y marcar `[x]` "Modo un jugador" de M3 en `ROADMAP.md`; verificar leyendo el diff.
- [x] 4.2 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [ ] 4.3 Archivar el cambio con `openspec-archive-change` (crea `modo-de-juego` y actualiza "Ventanas de la partida" en `interaccion-del-tablero`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
