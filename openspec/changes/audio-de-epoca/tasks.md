# Tasks

## 1. Lógica pura

- [x] 1.1 Crear `src/audio/cues.js` con `soundCuesFor(action, G)` y exportar desde `src/render/animations.js` lo necesario sin cambiar las animaciones; pruebas en `src/audio/cues.test.js`: pasos por casilla de la ruta, cañón para la artillería, mosquete para alcance mayor que 1, golpe para alcance 1, impacto en `GOLPE`, caída en `GOLPE + REACCION` solo si `killed`, y nada para `wait`; `npm test` en verde.
- [x] 1.2 Crear `src/audio/melodies.js` con `parseMelody` y los temas de EEUU, México, victoria y derrota; pruebas de alturas, duraciones, silencios y de que cada tema de fondo dura un número entero de compases; `npm test` en verde.
- [x] 1.3 Crear `src/audio/preferences.js` (sonido y música, sin valor = activo, errores de almacenamiento ignorados) con pruebas como las de `tutorialStorage`; `npm test` en verde.

## 2. Motor y síntesis

- [x] 2.1 Crear `src/audio/engine.js` (contexto perezoso, buses de efectos con compresor y de música, silencio y fundido por bus, `suspend`/`resume` con la pestaña, modo mudo sin `AudioContext`) y `src/audio/sfx.js` con las recetas; prueba de que sin `AudioContext` todas las llamadas son no-ops sin errores. Verificar a oído en `npm run dev` cada efecto.
- [x] 2.2 Crear `src/audio/music.js` (secuenciador con lookahead, instrumentos orquestales (metales, cuerdas, violín, bajo, timbales, tambor) y guitarra Karplus-Strong, reverberación en el bus de música, fundido cruzado, temas de final); verificar a oído en `npm run dev` que ambos temas suenan en bucle sin cortes y que el cambio es un fundido.

## 3. Integración

- [x] 3.1 Crear `src/audio/useGameAudio.js` y usarlo en `Board.jsx`: arranque al elegir bando, efectos de `G.lastAction` sin sonar al empezar ni al reiniciar, música del bando en turno, avisos de turno, escala y final. Verificar en `npm run dev` los escenarios de "Efectos de combate", "Música por bando" y "Avisos" jugando como México contra la IA hasta el final.
- [x] 3.2 Añadir el interruptor «Música» al encabezado, controlar `SoundProvider` en `main.jsx` para recordar «Sonido», y guardar ambos con `preferences.js`. Verificar en `npm run dev` "Apagar la música", "Volver a la demo", que «Sonido» apaga también los efectos de combate, y "Pestaña oculta".

## 4. Cierre

- [x] 4.1 Actualizar `AGENTS.md` (carpeta `src/audio/`, cómo se sincroniza con las animaciones, cómo añadir un efecto o una melodía) y marcar `[x]` la tarea de audio en `ROADMAP.md`; verificar leyendo el diff.
- [x] 4.2 Probar con `npm run build && npx vite preview` una partida completa con audio, sin errores en la consola, y una con `AudioContext` deshabilitado (sobrescrito en la consola) para el escenario "Sin Web Audio".
- [x] 4.3 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [ ] 4.4 Archivar el cambio con `openspec-archive-change` (crea la capacidad `audio` en `openspec/specs/`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
