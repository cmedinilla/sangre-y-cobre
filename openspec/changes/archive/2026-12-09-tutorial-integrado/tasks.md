# Tasks

## 1. Lógica y textos

- [x] 1.1 Crear `src/content/tutorial.js` con los diez consejos (cuatro comunes, tres de EEUU y tres de México) y `src/board/tutorial.js` con `initialTutorial`, `recordEvent` y `currentTip`; pruebas en `src/board/tutorial.test.js` para los escenarios del spec: primer consejo, avance por evento, acción adelantada, informativo con `entendido:<id>`, orden por bando, progreso separado por bando y `null` desde la ronda 4; `npm test` en verde.
- [x] 1.2 Crear `src/board/tutorialStorage.js` (leer y guardar `sangre-y-bronce:tutorial`, sin valor = activo, errores de almacenamiento ignorados) con pruebas que simulen `localStorage` ausente y que lanza; `npm test` en verde.

## 2. Interfaz

- [x] 2.1 Crear `src/board/TutorialTip.jsx` y sus estilos en `Board.css`; en `Board.jsx`, guardar el estado del tutorial, emitir los eventos desde `handleCellClick`, `handleWait`, `handleEndTurn`, el pronóstico tras moverse y la selección de artillería, y mostrar el consejo solo con tutorial activo, turno humano, sin fin de partida ni diálogo abierto. Verificar en `npm run dev` jugando como EEUU: la secuencia de consejos de las rondas 1–3 y que no aparece en el turno de la IA ni en la ronda 4.
- [x] 2.2 Añadir el `Switch` «Tutorial» al informe inicial y «Cerrar tutorial» al consejo, con la preferencia en `tutorialStorage`, y reiniciar el progreso en «Jugar de nuevo». Verificar en `npm run dev` los escenarios "Primera visita", "Cerrar y volver" y "Jugar de nuevo", y en dos jugadores que cada bando empieza por el primer consejo.

## 3. Cierre

- [x] 3.1 Actualizar `AGENTS.md` (archivos nuevos y cómo añadir un consejo), `BRIEFING.controls` en `src/content/historia.js` si hace falta mencionar el tutorial, y marcar `[x]` la tarea del tutorial en `ROADMAP.md`; verificar leyendo el diff.
- [x] 3.2 Probar con `npm run build && npx vite preview` una partida como México con el tutorial activo hasta la ronda 4, sin errores en la consola.
- [x] 3.3 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [x] 3.4 Archivar el cambio con `openspec-archive-change` (crea la capacidad `tutorial` en `openspec/specs/`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
