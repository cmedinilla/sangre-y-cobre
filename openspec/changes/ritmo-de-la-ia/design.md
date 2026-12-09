# Design

## Context

El turno de la IA vive en dos `useEffect` de `src/board/Board.jsx`:

- **Fase 1.** Tras `PAUSA_INICIO_TURNO` (700 ms) o `pauseAfterAction`, pide `nextAIMove` y guarda el anuncio en `aiPreview`. `pauseAfterAction` es `max(PAUSA_ENTRE_ACCIONES 450, actionDuration(lastAction) + MARGEN 120)`.
- **Fase 2.** Tras `DURACION_ANUNCIO` (650 ms), despacha el move.

Las animaciones del tablero (`IsoRenderer` en `src/render/PixiCanvas.js`) usan las constantes de `src/render/animations.js`. También las usan `actionDuration` (para la pausa de la IA) y `soundCuesFor` (`src/audio/cues.js`) para sincronizar el audio. Así, hay una sola fuente de tiempos.

Las preferencias de «Sonido», «Música» y «Tutorial» se guardan en `localStorage` con módulos pequeños (`src/audio/preferences.js`, `src/board/tutorialStorage.js`).

Costo actual por unidad de la IA que mueve y espera: 650 de anuncio + ~480 de animación y pausa + 650 de anuncio de la espera + 450 de pausa ≈ 2,2 s. Sin el anuncio de la espera: ≈ 1,1 s.

## Goals / Non-Goals

**Goals:**
- Recortar el turno de la IA sin que el jugador pierda de vista qué hizo: quitar las pausas que no muestran nada (esperas) y dar dos formas de ir más rápido (velocidad y salto).
- Una sola fuente de tiempos: la velocidad se aplica en un solo sitio y el renderizador, la pausa de la IA y el audio la heredan.
- No tocar `src/game`: la IA decide lo mismo.

**Non-Goals:**
- Un control de velocidad en el encabezado.
- Acelerar el aviso de cambio de turno (`TurnToast`, animación CSS de `interaccion-del-tablero`): no frena a la IA.
- Saltar turnos humanos o rebobinar.

## Decisions

### 1. La velocidad es un factor que divide los tiempos

- `src/render/animations.js` sigue exportando las constantes a ×1 y añade `scaled(ms, speed)`. `actionDuration(action, speed = 1)` divide su resultado por la velocidad.
- `soundCuesFor(action, G, speed = 1)` divide sus instantes.
- `IsoRenderer.render(state)` recibe `speed` en el estado (como ya recibe `G`, `reachable`, etc.) y lo usa al crear cada animación y efecto. Una animación en curso conserva la velocidad con la que empezó; el cambio vale desde la siguiente acción.
- En `Board.jsx`, las cuatro constantes de ritmo se dividen por la velocidad al usarlas.
- *Alternativa descartada:* acelerar el `ticker` de Pixi. Afectaría a todo lo que dibuja Pixi, pero no a los `setTimeout` de la IA ni a los tiempos del audio, que quedarían desincronizados.
- Valores ×1, ×2 y ×4: a ×4, el turno más largo de EEUU baja de ~22 s a menos de 4 s y una acción sigue siendo perceptible (un paso de ruta dura 30 ms). A ×1 todo queda exactamente como hoy.

### 2. Preferencia de velocidad

`src/board/speedStorage.js`, con `loadSpeed()` y `saveSpeed(speed)` sobre la clave `sangre-y-bronce:velocidad`. Guarda `'1'`, `'2'` o `'4'`. Sin valor, con un valor desconocido o si el almacenamiento falla, devuelve 1. Es el mismo patrón que `tutorialStorage.js`. `Board.jsx` guarda `speed` en su estado y lo pasa a `IsoBoard`, `useGameAudio` y `SettingsDialog`. En Ajustes, el selector es un `RadioGroup` de Materia UI con las tres opciones.

### 3. Las esperas no se anuncian

La fase 1 decide el move. Si es `wait`, lo despacha directamente, sin guardar `aiPreview`: el anuncio y su pausa desaparecen. La fase 1 ya esperó `pauseAfterAction` de la acción anterior, así que la espera nunca corta una animación en curso. Tras la espera, `lastAction` pasa a ser una acción `wait` de duración 0.

Para que la espera tampoco añada pausa, la pausa siguiente se calcula con una función pura nueva en `src/board/aiPacing.js`: `aiDelay({ lastAction, turnStarted, speed, skipping })`. Si la última acción es `wait`, la pausa es 0. Si no, es la de hoy dividida por la velocidad, y 0 durante un salto. Se prueba en `aiPacing.test.js`. La pausa inicial del turno se mantiene.

`describeAIMove` ya devuelve el anuncio de la espera y no cambia; solo deja de pedirse para las esperas.

### 4. Saltar el turno

`Board.jsx` guarda `skipping` (booleano).

- **Lo activan** «Saltar turno» (nuevo `CommandItem` con valor `saltar`, activo solo con `aiTurn`) y la tecla Espacio. La tecla se escucha en el mismo `keydown` en captura que Escape, y solo actúa con `aiTurn`, sin `[role="dialog"]` abierto y sin repetición de tecla. Sin ventana abierta, Espacio llama siempre a `preventDefault` y `stopPropagation`, también en el turno del jugador: así un Espacio de más tras el salto no activa el comando con foco (en la prueba, «Fin de turno» terminaba el turno del jugador). Enter sigue activando los comandos.
- **Mientras salta:**
  - la fase 1 corre con pausa 0 y despacha cada move sin anuncio (igual que las esperas);
  - el renderizador recibe `instant: true`, y el audio no programa efectos para acciones con un `id` visto mientras `skipping`.
- **Termina solo** cuando empieza un turno que no es de la IA o la partida acaba. `skipping` se reinicia al cambiar `ctx.turn`, al reiniciar y al salir al título.
- **Pausa:** si se abre la pausa, `aiTurn` es falso y la IA se detiene. Al continuar, el salto sigue, porque el jugador lo pidió para ese turno.
- **Renderizador instantáneo:** con `instant: true`, `IsoRenderer` coloca las figuras sin animar y retira las muertas al instante. Es el mismo camino que ya usa para «figuras que cambian de casilla sin una acción que lo explique» (el reinicio), ampliado a cualquier acción mientras dure el salto. Las acciones saltadas no crean números, humo ni efectos.
- **El registro de combate** no cambia: cada move escribe su entrada como siempre.
- *Alternativa descartada:* simular el resto del turno en un `G` local y despachar solo el resultado. boardgame.io aplica los moves de uno en uno, y despachar los mismos moves de siempre garantiza que el registro, el tutorial y la victoria funcionan igual.

### 5. Música y avisos durante un salto

La música del bando sigue. Los avisos del spec `audio` («Avisos») no cambian: el de turno suena al volver al jugador, y si la IA coloca una escala durante el salto, su aviso suena una vez, porque informa de algo que el jugador necesita saber. Solo se silencian los efectos de combate (`soundCuesFor`).

## Risks / Trade-offs

- **[Despachos en ráfaga]** Durante un salto cada move provoca un render de React. Con unas 20 acciones por turno es instantáneo para el jugador. → Si se nota lentitud, la pausa 0 puede pasar a `requestAnimationFrame`.
- **[StrictMode y efectos con pausa 0]** Un `setTimeout(…, 0)` sigue limpiándose en el retorno del efecto, igual que hoy. → Una prueba manual en `npm run dev` con StrictMode comprueba que no hay moves duplicados (el panel de depuración los mostraría como rechazados).
- **[Espacio y accesibilidad]** Capturar Espacio puede chocar con un botón enfocado. → Sin diálogos abiertos, Espacio no activa ningún control del tablero; con el teclado, los comandos se activan con Enter. Dentro de las ventanas Espacio funciona como siempre.
- **[Animación a medias al cambiar la velocidad]** → La velocidad nueva se aplica desde la siguiente acción.
- **[Reducir movimiento]** Sigue igual a cualquier velocidad. Los desvanecimientos también se dividen por la velocidad.

## Open Questions

Ninguna.
