## Context

- `Board.jsx` guarda `dialog` (`'briefing' | 'historia' | null`) y `mode` (`null` hasta elegir en el informe). La demo arranca con `dialog = 'briefing'`. Al terminar se pinta un `Modal` con el epílogo (`getEpilogue` de `src/content/historia.js`) y «Jugar de nuevo» (`handleRestart`: `reset()`, tutorial a cero, `mode = null`, informe).
- La IA juega con dos `useEffect` gobernados por `aiTurn = mode !== null && aiPlayer === ctx.currentPlayer && !gameOver`; cada fase es un `setTimeout` que se limpia al cambiar sus dependencias.
- Escape ya tiene un manejador global que deselecciona (`setSelectedId(null)`); los `Modal` de Materia (Radix) cierran con Escape si tienen `onClose`.
- El audio se arranca en `startBattle` (gesto del usuario) y `useGameAudio` calla la música cuando `mode` es `null`.
- `G.units` borra las unidades muertas; las iniciales están en `CHAPULTEPEC_MAP.units`. `G.ladders` guarda las escalas. `round` se calcula en `Board.jsx` con `currentRound(ctx)`.

## Goals / Non-Goals

**Goals:**
- Un flujo claro: título → informe → batalla → (pausa) → final → revancha o título.
- Reutilizar `Modal`, los interruptores existentes y las preferencias guardadas; nada de un router.
- Lógica nueva testeable fuera de React (resumen y titular del final).

**Non-Goals:**
- Guardar la partida, transiciones animadas entre pantallas, música propia del título.

## Decisions

### 1. Un solo estado de "ventana" en `Board.jsx`

`dialog` pasa a describir todas las ventanas: `'titulo' | 'briefing' | 'historia' | 'ajustes' | 'creditos' | 'pausa' | 'confirmar-reinicio' | 'confirmar-salida' | null`, y se añade `returnTo` (a qué ventana vuelve «Volver»: título, pausa o ninguna). Arranca en `'titulo'`.

- **Pausada** = `dialog` no es `null` con la partida en marcha y viene de la pausa (`dialog === 'pausa'` o `returnTo === 'pausa'`). `aiTurn` añade `&& !paused`: los efectos de la IA limpian su temporizador y, al continuar, la fase vuelve a empezar (el anuncio, si lo había, se mantiene porque depende de `aiPreview`, y su despacho espera de nuevo `DURACION_ANUNCIO`).
- El informe y el contexto abiertos **desde la pausa** también la mantienen; abiertos desde el título no hay partida que detener.
- *Alternativa:* una máquina de estados con varios `useState` (pantalla, pausa, diálogo). Más estados que pueden contradecirse; una sola variable con `returnTo` basta para estas ventanas.

### 2. Escape

El manejador global queda: si hay unidad seleccionada → deseleccionar; si no, con la batalla en marcha, sin final y sin ventana abierta → abrir la pausa. Con una ventana abierta, Escape lo resuelve Radix (`onClose`): la pausa se cierra (continuar), ajustes/créditos/informe/contexto vuelven a `returnTo`. El título, el informe inicial, las confirmaciones y el final no tienen `onClose` (Escape no hace nada), salvo que se indique: las confirmaciones sí cierran con Escape (= cancelar).

Para que el Escape que cierra un `Modal` no abra la pausa en el mismo pulso, el manejador global ignora el evento si `event.defaultPrevented` o si había una ventana abierta al pulsarlo.

### 3. Pantalla de título

Un `Modal` sin `onClose` no encaja (es una pantalla, no un diálogo). Componente `TitleScreen` que cubre el área de juego (`position: fixed`), con el tablero detrás difuminado (`filter: blur()` en `.game__board` mientras `dialog === 'titulo'`), el título en `Window` de Materia y las opciones con `Command` (mismo patrón que el menú de comandos, valor fijo en `null`). El tablero se monta igual (el renderizador se crea una vez), solo queda tapado.

### 4. Ajustes compartidos

`SettingsDialog` recibe los tres valores y setters. «Sonido» usa `useSound()` (ya controlado y guardado en `SoundRoot`); «Música» y «Tutorial» suben sus estados ya existentes de `Board.jsx`, así que el encabezado y el informe se actualizan solos.

### 5. Revancha, reiniciar y salir

- `restartBattle()` = `reset()` + tutorial a cero + deselección + `setDialog(null)`, **conservando `mode`**: lo usan «Revancha» y «Reiniciar batalla».
- `exitToTitle()` = `reset()` + tutorial a cero + `mode = null` + `setDialog('titulo')`. Con `mode = null` la música se calla (ya lo hace `useGameAudio`).
- `startAudio()` se llama también en «Revancha» por si el contexto quedó suspendido (no cuesta nada si ya existe).
- `useGameAudio` y el renderizador ya ignoran el reinicio (el id de `lastAction` vuelve a `null`), así que no suenan efectos ni hay animaciones espurias.

### 6. Pantalla de final y resumen

`src/board/battleSummary.js` (puro, probado):
- `endingHeadline(gameover, aiPlayer)` → `{ kind: 'victoria' | 'derrota', text }`: con IA, victoria si ganó `RIVAL[aiPlayer]`; en dos jugadores, `kind: 'victoria'` y «Victoria de <bando>».
- `battleSummary(G, round, initialUnits)` → `{ rounds, losses: { '0', '1' }, ladders }`: bajas = iniciales del bando − vivas; `initialUnits` se pasa desde `CHAPULTEPEC_MAP.units` para probar con estados pequeños.

`EndScreen` usa `Modal` con una clase nueva (`modal--victoria` dorado/verde, `modal--derrota` rojo apagado); `Modal` acepta `className`. Los textos («Victoria», «Derrota», «Victoria de», etiquetas del resumen, créditos, opciones del título) van a `src/content/historia.js` junto a los existentes.

### 7. Menú de comandos

Queda «Esperar», «Fin de turno» y «Pausa». «Pausa» está activa también en el turno de la IA y deshabilitada con la partida terminada.

### 8. «Pulsa para empezar» y música del título

- `dialog` arranca en `'inicio'`: `StartScreen` (mismo envoltorio que el título) espera un `pointerdown` o una tecla en `window`, llama a `startAudio()` y pasa a `'titulo'`. Sin ese gesto el navegador no deja sonar el `AudioContext`, por eso la pantalla existe. «Salir al menú» vuelve a `'titulo'`, no a `'inicio'`.
- `useGameAudio` recibe `menu` (verdadero cuando `dialog !== 'inicio'` y no hay `mode`). El tema es `SIDE_THEME[currentPlayer]` con partida, `'titulo'` con `menu`, si no `null`; `setTheme` ya hace el fundido cruzado.
- `THEMES.titulo` es un arreglo de la *Marcha de Zacatecas* transcrito de la reducción para piano publicada en Chicago (National Music Co., 1904; IMSLP #664750, dominio público): la introducción de trompetas y la primera sección (32 compases, 2/4), metales en la melodía, cuerdas en los acordes a contratiempo, bajo de marcha y tambor. Es una reducción: el trío y la sección de clarines quedan fuera. La marcha es de c. 1891–1892, unos 44 años después de 1847: se presenta como música del menú, no como música de la batalla. La autoría (Genaro Codina; a veces se discute con Fernando Villalpando) y la fecha se marcan "por verificar" en los créditos.
- La prueba de temas de fondo (compases enteros, voces de igual duración) se extiende a `titulo`.

## Risks / Trade-offs

- [Escape cierra una ventana y abre la pausa a la vez] → El manejador global comprueba el estado anterior al evento (decisión 2) y hay un escenario de prueba en el navegador.
- [Reanudar la IA repite la pausa de inicio de turno] → Es aceptable (menos de un segundo) y deja claro que el juego sigue.
- [El tutorial cuenta el título o la pausa como interrupción] → `tutorialStep` ya exige `dialog === null`; los consejos se ocultan en pausa y reaparecen al continuar.
- [Board.jsx crece más] → Las ventanas nuevas son componentes de presentación en archivos propios; `Board.jsx` solo decide cuál se ve.
