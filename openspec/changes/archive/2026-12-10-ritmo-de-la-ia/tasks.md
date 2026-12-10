# Tasks

## 1. Tiempos escalables

- [x] 1.1 En `src/render/animations.js`, añadir `scaled(ms, speed)` y el parámetro `speed = 1` a `actionDuration`. Pruebas en `animations.test.js`: a ×1 los valores no cambian; a ×2 y ×4 se dividen. Verificar con `npm test`.
- [x] 1.2 En `src/audio/cues.js`, añadir el parámetro `speed = 1` a `soundCuesFor` y dividir sus instantes. Pruebas en `cues.test.js` para el escenario «Pasos a doble velocidad» y para que ×1 no cambie. Verificar con `npm test`.
- [x] 1.3 Crear `src/board/speedStorage.js` (`loadSpeed`, `saveSpeed`, clave `sangre-y-bronce:velocidad`, valores 1, 2 y 4; si no hay valor, el valor es desconocido o falla el almacenamiento, devuelve 1). Pruebas en `speedStorage.test.js` con `localStorage` ausente, que lanza y con un valor inválido. Verificar con `npm test`.
- [x] 1.4 Crear `src/board/aiPacing.js` con `aiDelay({ lastAction, turnStarted, speed, skipping })`, que tiene las constantes de ritmo que hoy están en `Board.jsx`: pausa inicial; pausa tras una acción (al menos su animación más el margen); 0 tras una espera; dividido por la velocidad; 0 durante un salto. Pruebas en `aiPacing.test.js` para cada caso, incluido el escenario «Ataque letal a doble velocidad». Verificar con `npm test`.

## 2. Renderizador

- [x] 2.1 En `IsoRenderer` (`src/render/PixiCanvas.js`), leer `speed` del estado de `render()` y crear cada animación y efecto con duraciones `scaled(…, speed)`. La animación en curso conserva su velocidad. `IsoBoard.jsx` pasa `speed`. Verificar en `npm run dev` a ×1, ×2 y ×4 que el movimiento, el ataque, el número, el humo y la muerte se acortan, y que con `prefers-reduced-motion` nada se desplaza.
- [x] 2.2 Añadir `instant` al estado de `render()`: con `instant: true`, una acción nueva coloca las figuras y retira las eliminadas sin animar ni crear efectos, por el mismo camino que el reinicio. Verificar en `npm run dev` con la tarea 3.3 (escenario «Ataque letal saltado»).

## 3. Turno de la IA

- [x] 3.1 En `Board.jsx`, guardar `speed` (inicial `loadSpeed()`) y usar `aiDelay` en la fase 1. Las esperas se despachan sin `aiPreview`, y la duración del anuncio se divide por la velocidad. Verificar en `npm run dev`, jugando como México a ×1, que las esperas de la IA ya no se anuncian y que mover y atacar se anuncian como antes.
- [x] 3.2 Pasar `speed` a `useGameAudio`, que lo pasa a `soundCuesFor`. Verificar en `npm run dev` a ×2 que los pasos y el cañonazo caen con la imagen.
- [x] 3.3 Añadir el estado `skipping`:
  - el `CommandItem` «Saltar turno» (valor `saltar`), activo solo con `aiTurn`;
  - Espacio en el `keydown` en captura, solo con `aiTurn`, sin diálogo abierto y sin repetición, con `preventDefault`;
  - durante el salto, pausa 0, sin anuncios, `instant` al renderizador y sin efectos de combate en `useGameAudio`;
  - reiniciar `skipping` al cambiar `ctx.turn`, al reiniciar y al salir al título.

  Verificar en `npm run dev` los escenarios del spec: saltar a mitad de turno (el registro muestra todas las acciones), Espacio en el turno del jugador (no hace nada), pausa durante el salto, un salto que termina la partida y dos jugadores (no hay salto). Comprobar también que el panel de depuración no muestra moves rechazados con StrictMode.

## 4. Ajustes

- [x] 4.1 En `SettingsDialog.jsx`, añadir el selector «Velocidad» (`RadioGroup` con ×1, ×2 y ×4), con `speed` y un setter que llama a `saveSpeed`. Verificar en `npm run dev` el escenario «Cambiar la velocidad desde la pausa» y que la velocidad se recuerda al recargar.

## 5. Cierre

- [x] 5.1 Actualizar la documentación:
  - `AGENTS.md`: velocidad y salto en «Modo de juego», `aiPacing.js` y `speedStorage.js` en la estructura, y la nota de que las duraciones de `animations.js` son a ×1;
  - `BRIEFING.controls` en `src/content/historia.js`: «Saltar turno» o Espacio para saltar el turno de la IA;
  - `ROADMAP.md`: añadir y marcar en M4 la tarea «Velocidad ×1/×2/×4 y saltar el turno de la IA».

  Verificar leyendo el diff y que el informe muestra la línea.
- [x] 5.2 Probar con `npm run build && npx vite preview` una partida como EEUU a ×2 hasta la ronda 3, saltando al menos un turno de México, sin errores en la consola.
- [x] 5.3 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [x] 5.4 Archivar el cambio con `openspec-archive-change`, que actualiza `modo-de-juego`, `render-isometrico`, `audio` y `menus-y-pantallas` en `openspec/specs/`, y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
