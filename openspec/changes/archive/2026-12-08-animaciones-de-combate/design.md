# Design

## Context

- Los moves (`src/game/ChapultepecGame.js`) cambian `G` con Immer; un ataque letal hace `delete G.units[targetId]`. El estado no dice qué acción lo produjo: solo `G.log` lo cuenta en texto.
- `reachableCells` (`src/game/rules.js`) es un Dijkstra que guarda el costo mínimo por casilla pero no de dónde viene, así que no hay ruta.
- `IsoRenderer` (`src/render/PixiCanvas.js`) recibe `{ G, reachable, targets, selectedPosition }` en cada `render()`. `drawUnits` desliza en línea recta a la única unidad que cambió de casilla (`sprite.slide`, avanzado por `tick` en `app.ticker`, `DURACION_DESLIZAMIENTO = 220`), coloca directamente si cambian varias o con `prefers-reduced-motion`, y destruye al instante los sprites de unidades que ya no están.
- `Board.jsx` pausa `PAUSA_ENTRE_ACCIONES = 450` ms tras cada move de la IA antes de anunciar el siguiente.

## Goals / Non-Goals

**Goals:**
- Que cada acción se entienda solo mirando el tablero, con transformaciones y efectos sobre los sprites actuales (decisión del usuario: nada de cuadros nuevos todavía).
- Que el renderizador siga sin conocer las reglas: la ruta y el resultado del ataque vienen en el estado.
- Lógica de tiempos pura y probada.

**Non-Goals:**
- Un sistema genérico de animaciones o una cola de eventos: se anima solo la última acción.
- Interpolar la barra de vida (baja al recibir el golpe, sin transición).

## Decisions

### 1. `G.lastAction` escrito por los moves

Forma (datos planos, serializables):

```js
{ id, type: 'move', unitId, path: [origen, …, destino] }
{ id, type: 'attack', unitId, targetId, targetPosition, damage, killed }
{ id, type: 'wait', unitId }
```

`id = (G.lastAction?.id ?? 0) + 1`; `createInitialState` pone `lastAction: null`. Se escribe solo después de validar, así que un `INVALID_MOVE` no lo toca. `targetPosition` existe porque el objetivo eliminado ya no está en `G.units`.

El renderizador anima cuando `G.lastAction?.id` es **distinto** del último que vio (no "mayor"): al reiniciar, `lastAction` vuelve a `null` y la primera acción nueva vuelve a tener `id = 1`.

*Alternativa (descartada por el usuario):* comparar el estado anterior con el nuevo. No distingue quién atacó ni por dónde pasó la unidad.

### 2. Ruta con predecesores

`movePath(G, unitId, toIndex)` en `rules.js`: el mismo Dijkstra que `reachableCells` guardando el predecesor de cada casilla; reconstruye el camino o devuelve `null` si el destino no es alcanzable. Para no duplicar la búsqueda, ambas funciones usan un auxiliar interno `searchMoves(G, unitId)` → `{ cost: Map, prev: Map }`. El orden de exploración ya es determinista (vecinos en orden fijo, `sort` estable por costo), así que los empates se resuelven siempre igual.

`moveUnit` valida con `reachableCells` como hoy y registra `path: movePath(...)`.

### 3. Duraciones en un módulo puro: `src/render/animations.js`

Constantes y funciones sin Pixi, probadas en `animations.test.js`:

| Animación | Duración inicial |
| --- | --- |
| Paso de la ruta (con salto de 3 px) | 120 ms por casilla |
| Embestida (ida y vuelta, 8 px hacia el objetivo) | 180 ms |
| Fogonazo y humo (el golpe llega al aparecer el fogonazo) | 180 ms hasta el golpe; el humo se disipa en 600 ms sin bloquear |
| Destello y sacudida del objetivo | 260 ms |
| Parpadeo y desvanecimiento al morir | 380 ms |
| Número flotante (sube 16 px y se desvanece) | 900 ms, no cuenta en la duración |

- `actionDuration(lastAction)`: ruta = `120 × pasos`; ataque = `180 + 260 (+ 380 si eliminó)` = 820 ms como máximo, dentro de los 850 del spec. Una ruta tiene como mucho 3 pasos (el costo mínimo por paso es 1 y el movimiento máximo es 3): 360 ms.
- Curvas: `easeOutCubic` (ya existe en el renderizador, se mueve aquí), una función de salto `hop(t)` y una de sacudida `shake(t)` con desplazamientos enteros para no romper el pixel art.

### 4. El renderizador anima la última acción

En `render(view)`, antes de `drawUnits`:

1. Si `G.lastAction?.id !== this.lastActionId`, **termina** las animaciones de acción en curso (posiciones, alfa y tinte finales; destruye los sprites de muertes pendientes) y prepara la nueva. Los números flotantes y el humo son efectos independientes y siguen hasta acabar.
2. `drawUnits` coloca cada figura en su casilla, salvo las que tienen animación activa:
   - **move:** la unidad recorre `path` con una interpolación por tramo; `zIndex` del tramo = máximo de las profundidades de sus dos casillas + 5, y al final la de destino. Reemplaza la línea recta actual; se quita el criterio de "una sola unidad cambió" porque ahora la última acción dice quién se movió. Cualquier otra unidad que cambie de casilla se coloca directamente.
   - **attack:** fase de golpe (embestida o fogonazo, según `range === 1` del atacante; artillería = `heavy`), luego fase de reacción del objetivo: tinte blanco (`tint`) alternado y sacudida, número flotante; si `killed`, el sprite del objetivo **no** se destruye en el barrido de unidades ausentes: queda marcado como "muriendo" hasta que termina el parpadeo y el desvanecimiento.
   - Unidades ausentes sin un `killed` que las explique (reinicio, panel de depuración): se destruyen al instante, como hoy.
3. `tick` avanza todas las animaciones con `performance.now()`; sin animaciones activas no hace nada.

La barra de vida del objetivo se redibuja con la vida nueva al empezar la fase de reacción (antes del golpe muestra la vieja), para que el daño coincida con el número.

**Efectos:** un contenedor `effects` en el mundo con `zIndex` alto. El fogonazo es un rombo pequeño amarillo-blanco; el humo, 3–5 círculos grises que crecen y se desvanecen (más y más grandes en la artillería). El número flotante es un `Text` con la fuente pixel de la interfaz (Materia carga "Mako Pixel"; ya se espera `document.fonts.ready` en `init`), en rojo con contorno oscuro y posición redondeada a enteros. Los colores nuevos (fogonazo, humo, número) se agregan a `src/art/palette.js` (regla del proyecto: todo color de arte sale de ahí) y no cambian la lámina de sprites.

**Reducir movimiento:** se lee con `matchMedia` en cada acción. Sin ruta ni embestida ni sacudida ni subida del número; el destello y el desvanecimiento se mantienen (no desplazan nada) y la muerte se desvanece sin parpadear.

*Alternativa:* una pequeña máquina de estados por sprite con cuadros. Es lo que harán falta para los cuadros de pixel art pendientes; hoy sería estructura sin uso.

### 5. Pausa de la IA según la animación

En `Board.jsx`, la fase 1 del turno de la IA espera `Math.max(PAUSA_ENTRE_ACCIONES, actionDuration(G.lastAction) + 120)` cuando el turno ya empezó. Con el máximo de 820 ms queda en 940 ms, dentro del segundo del spec. `actionDuration` se importa de `src/render/animations.js` (módulo puro: `Board.jsx` no depende de Pixi).

## Risks / Trade-offs

- [Cambia la forma de `G`] → Partidas guardadas con el panel de depuración ("save"/"restore") de antes no tendrán `lastAction`; `G.lastAction?.id` lo tolera. No hay partidas persistidas en producción.
- [`G.lastAction` viaja en cada estado] → Es pequeño (una ruta de ≤ 4 casillas). No se acumula historial.
- [El jugador encadena acciones rápido] → Un estado nuevo termina al instante la animación anterior; los números flotantes siguen. Puede verse brusco con clics muy rápidos, pero nunca deja figuras fuera de su casilla.
- [Muerte diferida] → Durante ~400 ms hay una figura en una casilla que el estado ya marca vacía. Es solo visual: no tiene `hitArea` propio (los clics los recibe la casilla) y se destruye al terminar o al llegar otra acción.
- [Rotación o escalas fraccionarias rompen el pixel art] → Ninguna animación rota ni escala: solo traslada en píxeles enteros, cambia alfa y tinte.
- [Pruebas] → Rutas, `lastAction` y duraciones se prueban con Vitest; las animaciones en sí se verifican en el navegador.
