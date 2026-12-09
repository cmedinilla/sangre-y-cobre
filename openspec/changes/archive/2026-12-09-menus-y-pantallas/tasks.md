## 1. Lógica pura y textos

- [x] 1.1 Crear `src/board/battleSummary.js` con `endingHeadline` y `battleSummary`, con pruebas en `src/board/battleSummary.test.js`: victoria y derrota con IA de cada bando, «Victoria de <bando>» en dos jugadores, bajas por bando contra las unidades iniciales, escalas y rondas; `npm test` en verde.
- [x] 1.2 Añadir a `src/content/historia.js` los textos del título, de los créditos (proyecto y tecnologías; arte y música originales generados en código; sin nombres de personas) y de la pantalla de final.

## 2. Componentes

- [x] 2.1 Crear `TitleScreen` (título sobre el tablero difuminado, opciones con `Command`), `SettingsDialog` (Sonido, Música, Tutorial) y `CreditsDialog` en `src/board/`, con sus estilos en `Board.css`.
- [x] 2.2 Crear `PauseMenu` y las dos confirmaciones (reiniciar y salir), y `EndScreen` con titular, epílogo y resumen; `Modal` acepta `className` para `modal--victoria` y `modal--derrota`.

## 3. Integración en `Board.jsx`

- [x] 3.1 Estado `dialog` ampliado con `returnTo`, arranque en el título, «Nueva partida» y «Volver al menú» en el informe inicial; la IA no actúa con la pausa abierta (`aiTurn` con `!paused`). Verificar en `npm run dev` los escenarios de "Pantalla de título" y "Ajustes y créditos".
- [x] 3.2 Escape (deseleccionar, si no abrir la pausa; sin abrirla al cerrar otra ventana), «Pausa» en el menú de comandos en lugar de «Informe de misión» y «Contexto histórico», «Reiniciar batalla» y «Salir al menú» con confirmación. Verificar en `npm run dev` los escenarios de "Pausa", "Reiniciar y salir con confirmación" y "Pausa durante el turno de la IA" (el move anunciado no se ejecuta hasta continuar).
- [x] 3.3 Pantalla de final con «Revancha» (mismo modo, sin informe), «Menú principal» y «Contexto histórico», en lugar del epílogo actual. Verificar en `npm run dev` una derrota como México contra la IA (titular, estilo, resumen y revancha), una victoria y una partida de dos jugadores (forzando el final desde la consola si hace falta), y que tras la revancha no suenan efectos espurios y el tutorial empieza de nuevo.

## 5. Música del título y «Pulsa para empezar»

- [x] 5.1 Añadir `THEMES.titulo` a `src/audio/melodies.js` (Marcha de Zacatecas: introducción y primera sección, 2/4) y extender la prueba de temas de fondo a `titulo`.
- [x] 5.2 `useGameAudio` con `menu`: tema del título antes de elegir bando, fundido al tema del bando al empezar y vuelta al título al salir.
- [x] 5.3 `StartScreen` («Pulsa para empezar») con `dialog` inicial `'inicio'`; clic o tecla llaman a `startAudio()` y abren el título. Créditos con la marcha (autoría y fecha por verificar). Verificar en `npm run dev`: sin música antes del clic, marcha en el título, fundido al elegir bando, vuelta al salir.
- [x] 5.4 Actualizar `AGENTS.md` (audio y ventanas) y repetir la verificación final (`npm run lint`, `npm test`, `npm run build`, `npm run spec:validate`).

## 4. Cierre

- [x] 4.1 Actualizar `AGENTS.md` (ventanas y flujo de la partida, `battleSummary.js`, nuevos componentes) y marcar `[x]` la tarea del menú en `ROADMAP.md`; verificar leyendo el diff.
- [x] 4.2 Probar el flujo completo con `npm run build && npx vite preview` (título → informe → batalla → pausa → final → revancha → menú) sin errores en la consola, también con la ventana a 1280 px.
- [x] 4.3 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [x] 4.4 Archivar el cambio con `openspec-archive-change` (crea la capacidad `menus-y-pantallas` y sincroniza `interaccion-del-tablero`, `modo-de-juego`, `tutorial` y `audio`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
