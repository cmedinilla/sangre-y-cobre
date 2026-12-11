## Context

Ver proposal.md (Why). El estado de partida del que parte el diseño:

- **Tablero.** `IsoRenderer` (`src/render/PixiCanvas.js`) crea un lienzo de tamaño fijo según el mapa (`worldBounds`: unos 928 × 618 px). En CSS, `.iso-canvas` solo se encoge por ancho (`max-width: 100%; height: auto`). Cada casilla emite `pointertap` (clic) y `pointerover` (hover). `contextmenu` cancela la selección y `pointerleave` limpia el hover.
- **Foco y pronóstico.** `Board.jsx` guarda `hoverIndex`. De él salen `hoveredUnit`, el pronóstico, `previewPosition` (casilla «tras moverse»), la unidad del panel (`inspected`) y el evento del tutorial `pronosticoTrasMover` (en `handleHover`). `handleCellClick` decide entre seleccionar, atacar, mover y cancelar con un solo clic.
- **Diseño.** `.game__header` lleva el título, `TurnBanner` y los interruptores de sonido. `.game__layout` es un flex con `wrap`: el tablero y un panel de 320 px que cae debajo cuando no cabe. `TurnToast` ya está posicionado sobre el tablero (`.board-frame` es `position: relative`).
- **Ventanas.** `Modal` ya limita su alto (`max-height: calc(100svh - 48px)`) y usa `mako-scroll`. La pantalla de título (`.title-screen`) es `position: fixed` y centra su ventana sin límite de alto.
- **Textos.** Los consejos (`src/content/tutorial.js`) y la ayuda del informe (`src/content/historia.js`) hablan de clic, cursor, Esc, clic derecho y Espacio.

## Goals / Non-Goals

**Goals:**
- Reutilizar todo lo que hoy cuelga de `hoverIndex`: el foco táctil es el mismo estado, no un segundo sistema de pronóstico.
- Que la decisión «qué hace este toque» sea lógica pura y probada.
- Que el diseño compacto sea casi todo CSS (media queries), sin un árbol de componentes distinto para el móvil.
- Con ratón, cero cambios de comportamiento.

**Non-Goals:**
- Cambiar el tamaño del rombo, el mapa o la resolución del lienzo.
- Detectar el «tipo de dispositivo».
- Gestos (pellizcar, arrastrar, mantener pulsado).

## Decisions

### 1. La entrada se decide por evento; el entorno, por media queries

Cada `pointertap` de Pixi trae `event.pointerType` (`'mouse' | 'touch' | 'pen'`). `IsoRenderer` lo pasa en el callback: `onCellClick(index, { touch })`. Además, ignora `pointerover` cuando `pointerType === 'touch'`: con el dedo, Pixi emite *over* justo antes del *tap*, y eso no debe contar como hover.

El resto de condiciones se leen con `matchMedia` en un hook nuevo, `useDisplayMode()` (`src/board/useDisplayMode.js`). Devuelve `{ coarse, compact, rotate }` y se actualiza con los eventos `change` de cada media query:

| Condición | Media query | Para qué |
| --- | --- | --- |
| `coarse` | `(pointer: coarse)` | textos táctiles; aviso para girar |
| `compact` | `(max-height: 500px)` | clase `game--compacta` (el CSS hace el resto) |
| `rotate` | `(pointer: coarse) and (orientation: portrait) and (max-width: 599px)` | aviso para girar |

`useSyncExternalStore` lee las consultas ya en el primer render, así que el CSS cuelga solo de la clase `game--compacta`, sin repetir la consulta en una `@media`. La única `@media` es `(pointer: coarse)`, que agranda las opciones de los menús (unos 20 px de alto en Materia UI) a 32 px.

*Alternativas:* (a) leer el user agent: frágil, y un iPad moderno dice ser un Mac; (b) un modo táctil global con `(pointer: coarse)` para todo: falla en portátiles táctiles, donde el ratón también es puntero «fino». Decidir por evento es exacto y gratis.

### 2. El foco táctil reutiliza `hoverIndex`; la decisión es pura

Nuevo módulo puro `src/board/touch.js`:

```
resolveTap({ index, focus, unit, selected, currentPlayer, humanTurn, reachable, targets })
  -> { type: 'select' | 'deselect' | 'focus' | 'move' | 'attack' | 'cancel' | 'none', index }
```

Las reglas, en orden:

1. Si no es turno humano, el toque solo enfoca (`focus`).
2. Una unidad propia que puede actuar se selecciona o deselecciona, igual que hoy.
3. Si `index !== focus`, el toque enfoca.
4. Si `index === focus` y la casilla es un objetivo atacable, ataca; si es alcanzable, mueve.
5. Si `index === focus` y no se puede actuar allí, cancela la selección.

`Board.jsx` llama a `resolveTap` cuando el clic viene con `touch`. Despacha el resultado con las mismas ramas que ya existen en `handleCellClick`: los moves, los eventos del tutorial y `setSelectedId`. «Enfocar» es `handleHover(index)`, así que el evento del tutorial `pronosticoTrasMover` se registra igual que con el cursor.

El foco (`hoverIndex`) se limpia al despachar `move` o `attack`, al cambiar `selectedId` y al cambiar `ctx.turn`. Hoy, con ratón, el siguiente `pointerover` lo corrige solo; con el dedo no hay *over*, así que hay que limpiarlo a mano. Para no tocar la lógica del ratón, la limpieza solo ocurre cuando el último foco vino de un toque (`focusByTouch`).

El renderizador ya dibuja el contorno de hover para el `hoverIndex` interno. Como con el dedo ignora *over*, el foco táctil se le pasa en la vista (`focusPosition`) y se dibuja con el mismo trazo.

*Alternativa:* un estado `pendingTap` separado de `hoverIndex`. Habría que duplicar el cálculo del pronóstico y de `previewPosition`, y los dos estados podrían discrepar.

### 3. El segundo toque también para mover

Mover es irreversible (no hay deshacer) y con rombos de ~37 px es fácil fallar. Por eso el primer toque en una casilla alcanzable solo la marca (el contorno del foco sobre el resaltado azul) y el segundo mueve. El coste es un toque más por movimiento. Seleccionar no lo necesita: deseleccionar es gratis.

*Alternativa:* mover con un toque y confirmar solo los ataques. Es más rápido, pero un dedo torpe gasta el movimiento de la unidad sin remedio.

### 4. Diseño compacto: clase en `.game` y CSS

Con `compact`, `.game` recibe `game--compacta`, y de esa clase cuelga todo el CSS:

```
+----------------------------------------------------------------+
| .board-frame (alto: 100svh)                      | .panel       |
|  [TurnBanner superpuesto, arriba a la izquierda] | (100svh,     |
|                                                  |  overflow-y) |
|          lienzo: max-height = alto disponible,   | tip          |
|          width:auto (proporción del lienzo)      | unidad       |
|                                                  | pronóstico   |
|                                                  | comandos     |
|                                                  | objetivo     |
|                                                  | registro     |
+----------------------------------------------------------------+
```

- No se renderiza `.game__header`. `TurnBanner` se renderiza dentro de `.board-frame` (`.board-frame__turn`), en la esquina superior izquierda, que el rombo isométrico deja vacía. Usa su variante `compact`: nombre corto del bando y sin la etiqueta «Por actuar».
- `.game__layout` deja de envolver (`flex-wrap: nowrap`) y ocupa `100svh`. El padding de `.game` se reduce a casi nada.
- `.iso-canvas` pasa a `width: auto; height: auto`, con `max-height` y `max-width` según el alto de la pantalla y el ancho que deja el panel. Con las dos dimensiones en `auto`, esos límites escalan el lienzo sin deformarlo; con el `width` en línea que pone Pixi, no. El lienzo conserva su proporción y no cambia su resolución interna, así que las coordenadas de Pixi y los `hitArea` siguen valiendo. El navegador solo lo escala.
- `.panel` usa un ancho flexible (`clamp(240px, 32vw, 320px)`), ocupa el alto de la pantalla y se desplaza (`overflow-y: auto`). El orden de las secciones ya pone primero el tutorial, la unidad, el pronóstico y los comandos. Además, los comandos son `position: sticky; bottom: 0`: en la prueba a 844 × 360, con un consejo del tutorial y una unidad seleccionada, quedaban por debajo del borde y hacía falta desplazar para llegar a «Fin de turno».
- `.title-screen__window` recibe `max-height` y `overflow-y: auto`. El nombre del juego y el subtítulo se reducen.

*Alternativa:* un `CompactBoard.jsx` separado. Duplicaría el JSX de `Board.jsx`, que ya es largo, y cada cambio futuro habría que hacerlo dos veces.

### 5. El aviso para girar entra en `paused`

Con `rotate`, `Board.jsx` renderiza un `RotateNotice` a pantalla completa (fijo, por encima de todo, con su texto en `historia.js`) y suma `rotate` a `paused`. Así, la IA espera, el anuncio pendiente se conserva y el tablero no acepta entrada, por el mismo camino que la pausa. Escape y Espacio tampoco hacen nada mientras se ve el aviso. No abre `dialog` ni cambia `returnTo`: la ventana que hubiera abierta sigue ahí al girar.

### 6. Gestos del navegador

En el lienzo:
- `touch-action: manipulation`: sin zoom por toque doble y sin el retraso de 300 ms.
- `-webkit-touch-callout: none` y `user-select: none`: sin menú ni selección al mantener pulsado.
- `-webkit-tap-highlight-color: transparent`.

`contextmenu` ya llama a `preventDefault()`, pero en un móvil, mantener pulsado dispara `contextmenu` y hoy eso cancelaría la selección. Por eso `handleContextMenu` solo cancela si el último puntero no fue táctil.

### 7. Textos: una variante `touch` junto al texto

En `src/content/tutorial.js`, los consejos afectados ganan `textTouch`, y `TutorialTip` elige según `coarse`. La lista y los `completesOn` no cambian, así que `tutorial.js` (lógica) y sus pruebas no se tocan. En `historia.js`, la ayuda del informe gana su lista táctil, y el informe la elige con el mismo criterio. Una prueba exige que ningún texto táctil contenga «clic», «cursor», «Esc», «Espacio» ni «derecho».

## Risks / Trade-offs

- **[Rombos de ~37 px pueden quedarse cortos en teléfonos pequeños]** → El segundo toque hace inofensivo el error. Se prueba en un teléfono real antes de archivar. Si no basta, el zoom queda como cambio aparte (fuera de alcance).
- **[Barra del navegador variable: `100vh` miente en iOS]** → Usar `svh` (alto pequeño), que ya usa `index.css`. El tablero puede quedar algo menor de lo posible con la barra oculta, pero nunca se corta.
- **[Pixel art escalado a un factor no entero se ve algo irregular]** → Ya pasa hoy cuando la ventana es más estrecha que el lienzo. Se acepta: cambiar la resolución del lienzo queda fuera de alcance.
- **[Pixi podría emitir otra secuencia de eventos táctiles de la supuesta]** → Lo cubre la prueba en el navegador con la emulación táctil de Chrome DevTools y en un teléfono real (ver tasks.md). La lógica de decisión está aislada en `touch.js`.
- **[Una ventana de escritorio de menos de 500 px de alto entra en compacto]** → Es lo deseable: el diseño compacto también es mejor ahí.
- **[El aviso para girar en una tablet pequeña en vertical]** → Solo aparece por debajo de 600 px de ancho. Las tablets en vertical (≥ 744 px) juegan con el diseño de siempre.

## Migration Plan

No hay datos ni formatos que migrar. Es un despliegue normal en GitHub Pages; para revertir, basta con revertir el commit.
