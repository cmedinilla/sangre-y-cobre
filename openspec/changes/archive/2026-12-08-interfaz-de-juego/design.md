# Design

## Context

- `Board.jsx` (≈330 líneas) concentra selección, turno de la IA, panel, pronóstico, menú, registro y diálogos. El panel usa `UnitPortrait`, `Badge`, `Gauge` y `StatTable`; el pronóstico es un `Alert` con `computeDamage`; el encabezado, un `Banner` con la ronda, el bando e "IA jugando…".
- `computeDamage` (`rules.js`) suma ataque + `BASE_DAMAGE` + signo de la diferencia de altura − defensa − cobertura, con mínimo 1. El desglose no existe fuera de esa expresión.
- `G.log` es un array de textos, el más nuevo primero, con un máximo de 30 (`MAX_LOG`). Lo escriben `turn.onBegin` (ronda), `attack` (ataque y caída) y `moveUnit` (escala). Solo `Board.jsx` lo lee, con `key = G.log.length - i`, que se desplaza al llegar al tope.
- La IA ya calcula ataques hipotéticos desde otras casillas (`hypotheticalDamage` en `ai.js`: un `G` mínimo con la unidad movida).
- `IsoRenderer.render({ G, reachable, targets, selectedPosition })` dibuja resaltados en `drawOverlays` con trazos de `HIGHLIGHT`.

## Goals / Non-Goals

**Goals:**
- Que el desglose y el pronóstico salgan de las mismas reglas que aplican el daño: ningún cálculo de daño en la UI.
- Partir `Board.jsx` en componentes de presentación, sin mover la lógica del turno ni de la selección.

**Non-Goals:**
- Cambiar el layout general, la tipografía o el tema de Materia UI.
- Registrar más tipos de suceso que los cuatro actuales.

## Decisions

### 1. `damageBreakdown` como fuente única del daño

```js
damageBreakdown(G, attackerId, targetId) → { attack, base, height, defense, cover, total }
computeDamage = (G, a, t) => damageBreakdown(G, a, t).total
```

`defense` y `cover` se devuelven como números positivos que restan; `total = max(1, attack + base + height − defense − cover)`. La prueba recorre todas las combinaciones de ataque válidas del mapa de Chapultepec en su estado inicial (con unidades recolocadas) y comprueba `total === computeDamage`.

### 2. `bestAttackFrom` para el pronóstico tras moverse

`bestAttackFrom(G, unitId, targetId) → { cell, breakdown } | null`, en `rules.js`:

- `null` si la unidad ya se movió, si ya puede atacar al objetivo desde su casilla (lo cubre el pronóstico normal) o si es pesada (`heavy`: no ataca tras moverse).
- Para cada casilla de `reachableCells`, en orden de índice, construye el estado hipotético con la unidad en esa casilla y `hasMoved: true` (como `hypotheticalDamage` de la IA) y pregunta a `canAttack` y `damageBreakdown`.
- Elige la de mayor `total` y, si empatan, la de menor `movePath(...).length`; el resto del empate lo resuelve el orden de índice, que es estable.

*Alternativa:* reutilizar `unitOptions` de `ai.js`. Mezcla riesgo y avance (utilidad de la IA), y el jugador espera "el golpe más fuerte", no la jugada de la IA. Se extrae un auxiliar `withUnitAt(G, unitId, cell)` en `rules.js` y `ai.js` pasa a usarlo, así no queda duplicado.

El tablero pasa la casilla elegida como `previewPosition` al renderizador.

### 3. Entradas del registro estructuradas

```js
{ id, kind: 'ronda' | 'ataque' | 'caida' | 'escala', player, text }
```

`log(G, kind, player, text)`: `id = (G.log[0]?.id ?? 0) + 1`, con los textos actuales sin cambios. `player` es el bando del turno (`ronda`), el del atacante (`ataque`), el de la unidad caída (`caida`) y el de quien puso la escala (`escala`). El componente usa `key={entry.id}`. Los specs que citan los textos del registro (`combate`, `turnos-y-victoria`, `escalas-de-asalto`) siguen valiendo porque `text` no cambia.

*Alternativa:* deducir bando y tipo del texto en la UI. Frágil (nombres como "Infantería" existen en ambos bandos).

### 4. Componentes de presentación en `src/board/`

- `UnitPanel.jsx`: retrato, nombre, bando, HP, estadísticas, estado ("Puede moverse" / "Ya se movió" / "Ya actuó", con `Badge`), casilla ("Bosque · altura 2 · cobertura +1") y la nota de alcance para unidades con `range > 1`.
- `Forecast.jsx`: `Alert` con atacante → objetivo, total, desglose en una línea ("Ataque 4 + base 2 + altura 1 − defensa 2 − cobertura 1") y "HP 15 → 11"; con `fromMove` muestra "Tras moverse" en el título.
- `CombatLog.jsx`: `<ol>` con clase por `kind` y `player`; los separadores de ronda ocupan la fila entera y las caídas y escalas van en negrita con un icono de texto ("✝", "⇡").
- `TurnBanner.jsx`: ronda, bando, "Por actuar N/M" e "IA jugando…".
- `TurnToast.jsx`: el aviso sobre el tablero; se muestra cuando cambia `ctx.turn` (no en el primer render ni con el informe abierto antes de elegir modo), dura 1,4 s y no captura el ratón (`pointer-events: none`). La animación es CSS (aparece deslizándose y se desvanece); `@media (prefers-reduced-motion: reduce)` deja solo la opacidad.

`Board.jsx` conserva el estado (selección, cursor, modo, turno de la IA) y calcula qué pasar a cada componente.

Los colores de bando del registro y del aviso usan los de la paleta (`mexico`, `usa`) como variables CSS en `Board.css`, igual que los `turn-banner--p0/p1` actuales.

### 5. Casilla de vista previa en el renderizador

`render({ ..., previewPosition })`: `drawOverlays` dibuja un rombo con trazo discontinuo (`HIGHLIGHT.preview`, blanco con alfa) en esa casilla. `IsoBoard.jsx` añade la prop y la pasa como el resto.

## Risks / Trade-offs

- [`bestAttackFrom` en cada movimiento del cursor] → Recorre ≤ ~20 casillas alcanzables con `canAttack`; solo se calcula cuando hay unidad seleccionada sin mover y el cursor está sobre un enemigo. Es despreciable frente al render de Pixi.
- [Cambia la forma de `G.log`] → Partidas guardadas con el panel de depuración de antes tendrán textos sueltos. El componente trata una entrada de tipo `string` como `{ kind: 'ataque', text }` sin bando, para no romperse.
- [El aviso de turno tapa el tablero en el turno de la IA] → No captura clics y dura menos que la pausa inicial de la IA (700 ms de pausa + 650 ms de anuncio); queda en la parte superior del tablero, lejos del cerro.
- [El panel crece en altura] → El desglose es una sola línea y el estado es un `Badge`; se revisa en el navegador que el panel siga cabiendo junto al tablero a 1280 px de ancho.
