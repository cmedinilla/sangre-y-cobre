## Why

La demo ya está publicada en GitHub Pages y se va a compartir por enlace. Mucha gente la abrirá en el teléfono, y hoy ahí apenas se puede jugar. En un teléfono horizontal el lienzo (~928 × 618 px) se encoge hasta casillas de unos 37 px. El panel lateral cae debajo del tablero, así que hay que desplazar la página. Lo más grave: el pronóstico de daño, el pronóstico «tras moverse» y el panel de la unidad dependen de pasar el cursor por encima, cosa que no existe con el dedo. Además, tocar un enemigo lo ataca sin enseñar antes el daño. Avanza el hito **M5 — Distribución** del `ROADMAP.md`. Hoy no hay una línea para esto: se añade una.

## What Changes

- **Modo táctil.** Se activa cuando el puntero principal es el dedo, sin mirar el nombre del navegador. Tocar una casilla la enfoca, igual que hoy pasar el cursor: el panel muestra la unidad y, si hay unidad seleccionada, el pronóstico o la casilla «tras moverse». Mover y atacar piden un segundo toque sobre la misma casilla. Seleccionar una unidad propia sigue siendo un solo toque. Con ratón no cambia nada.
- **Diseño compacto para el teléfono horizontal.** Se aplica cuando la ventana es baja. El tablero se escala para caber entero en el alto disponible, sin desplazar la página. Desaparece el encabezado: el título y los interruptores de «Sonido» y «Música» ya están en Ajustes. El indicador de turno pasa a una esquina del tablero. El panel queda en una columna a la derecha: consejo del tutorial, unidad, pronóstico y comandos arriba; objetivo y registro debajo, y la columna se desplaza sola si no cabe.
- **Aviso «Gira el teléfono».** Aparece con el modo táctil en vertical y una pantalla estrecha. Mientras se ve, tapa la partida, la IA espera y el tablero no acepta toques. Desaparece al girar el teléfono.
- **Textos según la entrada.** Los consejos del tutorial y la ayuda del informe que hablan de «clic», «pasar el cursor», Esc, clic derecho o Espacio tienen una versión táctil.
- **Sin gestos del navegador sobre el tablero.** Un toque doble no hace zoom en la página, y mantener pulsado no abre el menú del navegador.

Fuera de alcance:

- Zoom con dos dedos y arrastre del tablero. Se valorará en otro cambio tras probar en teléfonos reales.
- Jugar en vertical, más allá del aviso para girar el teléfono.
- Pantalla completa, PWA o instalar la demo como app.
- Rediseñar el tablero para pantallas pequeñas: otro tamaño de rombo, otro mapa o un dibujo distinto de las figuras.
- Vibración, gestos (deslizar, mantener pulsado) y controles con mando.
- Que el panel quepa junto al tablero en un escritorio de 1280 px. Es otra tarea del ROADMAP (M4), aunque este diseño pueda servirle de base.

## Capabilities

### New Capabilities
- `juego-en-movil`: cómo se detectan la entrada táctil y la pantalla de teléfono, el flujo de tocar para enfocar y tocar otra vez para confirmar, el diseño compacto en horizontal, el aviso para girar el teléfono y los textos según la entrada.

### Modified Capabilities
- `interaccion-del-tablero`: el «Indicador de turno» ya no vive siempre en el encabezado (en el diseño compacto va sobre el tablero). «Ventanas de la partida» deja de exigir el interruptor de sonido en el encabezado cuando el encabezado no se muestra; «Sonido» sigue en Ajustes.

## Impact

- `src/board/Board.jsx`: el modo táctil (foco por toque y segundo toque para confirmar), las clases del diseño compacto, el aviso para girar el teléfono como parte de `paused`, y el indicador de turno sobre el tablero.
- `src/render/PixiCanvas.js` e `IsoBoard.jsx`: distinguir el toque del ratón (`pointerType`) para no tratar como «hover» lo que en táctil es un toque. Desactivar los gestos del navegador en el lienzo.
- `src/board/Board.css`: el diseño compacto (tablero ajustado al alto, columna derecha desplazable, encabezado oculto) y el aviso para girar.
- Nuevo módulo puro para decidir el resultado de un toque (enfocar, seleccionar, mover, atacar o cancelar), con pruebas. Nuevo hook para leer las condiciones de entrada y pantalla con `matchMedia`.
- `src/content/tutorial.js` y `src/content/historia.js`: versiones táctiles de los textos.
- Specs: nuevo `juego-en-movil`; delta en `interaccion-del-tablero`. `AGENTS.md` y `ROADMAP.md`.
- No cambian las reglas de `src/game` ni el guardado.
