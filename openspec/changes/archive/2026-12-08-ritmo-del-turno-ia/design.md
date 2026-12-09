# Design

## Context

- `Board.jsx` tiene un efecto que, en el turno de la IA, llama a `nextAIMove(G, ctx.currentPlayer)` dentro de `setTimeout(…, 0)` y despacha el move (o `events.endTurn()` si devuelve `null`). Cada estado nuevo de boardgame.io dispara el efecto otra vez; la limpieza cancela el timeout (StrictMode).
- `nextAIMove` devuelve `{ move: 'moveUnit' | 'attack' | 'wait', args }`. Con `moveUnit` los args son `[unitId, cell]`; con `attack`, `[unitId, targetId]`; con `wait`, `[unitId]`.
- `IsoRenderer.render({ G, reachable, targets, selectedPosition })` redibuja resaltados y unidades; `drawUnits` coloca cada sprite con `position.set` directo, sin animación.
- El panel calcula `inspected` (unidad bajo el cursor o seleccionada) y `forecast` (seleccionada + enemigo atacable bajo el cursor).

## Goals / Non-Goals

**Goals:**
- Que cada acción de la IA se pueda seguir a simple vista, reutilizando los resaltados y el panel que ya existen.
- Mantener la separación lógica / presentación: la descripción del anuncio es pura y probada; los tiempos y la animación viven en la UI y el render.

**Non-Goals:**
- Una cola de animaciones general ni un sistema de eventos de combate (eso llega con M4).
- Ajuste de velocidad por el usuario.

## Decisions

### 1. Turno de la IA en tres fases dentro de `Board.jsx`

Estado local `aiPreview` (`{ next, announce }` o `null`) y dos efectos:

1. **Pausa → anuncio.** Si `aiTurn` y no hay `aiPreview`, un `setTimeout` calcula `nextAIMove(G, …)` y guarda el anuncio. Si devuelve `null`, llama a `events.endTurn()`. La espera es `PAUSA_INICIO_TURNO` si nadie del bando ha actuado todavía en el turno, y `PAUSA_ENTRE_ACCIONES` si no.
2. **Anuncio → ejecución.** Si hay `aiPreview`, un `setTimeout` de `DURACION_ANUNCIO` despacha el move y limpia `aiPreview`. El estado nuevo de `G` vuelve a disparar la fase 1.

Ambos efectos cancelan su timeout en la limpieza (StrictMode, cambio de estado, desmontaje). Si `aiTurn` deja de ser verdadero (fin de partida, reinicio con `mode = null`), `aiPreview` se descarta antes de pintarse: guarda el `G` con que se calculó y el anuncio se deriva como `aiTurn && aiPreview.G === G ? aiPreview.announce : null` en lugar de limpiarlo con un efecto, para no añadir un render intermedio.

Tiempos iniciales (constantes con nombre al inicio de `Board.jsx`, para ajustarlos probando): `PAUSA_INICIO_TURNO = 700`, `DURACION_ANUNCIO = 650`, `PAUSA_ENTRE_ACCIONES = 450` ms. Todos ≤ 1 s, como pide el spec. Un turno de EEUU de ~10 unidades con movimiento y ataque dura ~20 s; aceptable para la demo y fácil de bajar.

*Alternativas:* un `async` con `await sleep()` que despacha todo el turno (difícil de cancelar al reiniciar y despacha sobre un `G` viejo); calcular el anuncio en el mismo timeout que lo ejecuta (no deja ver nada).

### 2. Anuncio como función pura en `ai.js`

`describeAIMove(G, next)` → `{ unitId, position, moveTo, targetId }` (`moveTo` y `targetId` en `null` cuando no aplican), a partir del move de `nextAIMove`. El tablero lo traduce a la vista que ya existe:

- `selectedPosition = position` de la unidad que actúa,
- `reachable = moveTo !== null ? [moveTo] : []`,
- `targets = targetId !== null ? [targetId] : []`.

Así el renderizador no cambia de interfaz ni conoce a la IA (spec "Separación de responsabilidades"). En el panel, durante el turno de la IA, `inspected` es la unidad anunciada (salvo que el cursor esté sobre otra unidad) y `forecast` se calcula con `computeDamage(G, unitId, targetId)` cuando hay objetivo.

*Alternativa:* nuevos tipos de resaltado (p. ej. una flecha de ruta). Más claro quizá, pero añade arte nuevo; se puede revisar en M4.

### 3. Deslizamiento en `IsoRenderer`

Cada sprite recuerda su casilla (`sprite.cell`). En `drawUnits`, si la unidad ya existía y su casilla cambió, se guarda una interpolación `{ from: {x, y}, to: {x, y}, t0 }` partiendo de la posición dibujada actual (no de la casilla vieja, para que un estado nuevo a mitad de camino continúe sin saltos). Un callback de `app.ticker` avanza las interpolaciones activas con *ease-out* durante `DURACION_DESLIZAMIENTO = 220` ms y las borra al terminar.

Profundidad: durante el deslizamiento, `zIndex = max(depth(origen), depth(destino)) + 5`, para que la figura no quede tapada por el terreno de la casilla de destino; al terminar queda `depth(destino) + 5`.

Un move cambia de casilla a una sola unidad; si en un mismo estado cambian varias, o reaparece una figura que no existía (reinicio, panel de depuración), se trata como estado nuevo y nada se desliza.

`prefers-reduced-motion` se lee con `matchMedia` en cada `render` (barato) y, si está activo, se coloca la figura directamente. Las unidades nuevas (sin sprite previo) se colocan sin animación, lo que cubre el estado inicial y `reset()`.

La duración (220 ms) cabe dentro de `PAUSA_ENTRE_ACCIONES`, así que el siguiente anuncio de la IA llega con la figura ya en su sitio.

*Alternativa:* seguir la ruta casilla por casilla. Requiere que el renderizador conozca la ruta (reglas de movimiento) o que el estado la guarde; se deja para M4.

## Risks / Trade-offs

- [El `G` cambia entre el anuncio y la ejecución] → En un jugador solo la IA despacha moves durante su turno (la entrada humana está bloqueada), así que el anuncio se calcula sobre el mismo `G` con el que se ejecuta. Si `G` cambiara igual, la limpieza del efecto cancela el timeout y la fase 1 vuelve a decidir.
- [Turnos largos aburren al repetir partidas] → Constantes con nombre en un solo lugar; un control de velocidad queda fuera de alcance y anotado.
- [React Compiler y handlers sin anuncio] → Usar encadenamiento opcional (`aiPreview?.announce`) como pide `AGENTS.md`.
- [Ticker de Pixi corriendo siempre] → El callback no hace nada si no hay interpolaciones activas; se quita en `destroy()`.
- [Pruebas] → La lógica de tiempos y el deslizamiento no tienen pruebas unitarias (dependen de timers y de Pixi); se verifican en el navegador. `describeAIMove` sí se prueba.
