## 1. Lógica del toque

- [x] 1.1 Crear `src/board/touch.js` con `resolveTap` (seleccionar, deseleccionar, enfocar, mover, atacar, cancelar, nada) según design.md, decisión 2; verificar con `src/board/touch.test.js`: primer toque enfoca, segundo ataca o mueve, otra casilla cambia el foco, doble toque en casilla inválida cancela, en el turno de la IA solo enfoca, la unidad propia se selecciona con un toque
- [x] 1.2 Crear `src/board/useDisplayMode.js` (`coarse`, `compact`, `rotate` con `matchMedia` y sus eventos `change`; sin `matchMedia`, todo falso); verificar con una prueba que use un `matchMedia` falso y cambie una consulta

## 2. Renderizador

- [x] 2.1 En `PixiCanvas.js`, pasar `{ touch }` en `onCellClick`, ignorar `pointerover` táctil, no cancelar con `contextmenu` tras un toque y dibujar `focusPosition` con el trazo del hover; propagarlo en `IsoBoard.jsx`; verificar que con ratón el hover, el clic y el clic derecho siguen igual en `npm run dev`
- [x] 2.2 Añadir al lienzo `touch-action: manipulation`, `-webkit-touch-callout: none`, `user-select: none` y `-webkit-tap-highlight-color: transparent`; verificar con la emulación táctil de Chrome DevTools que un toque doble no hace zoom

## 3. Flujo táctil en el tablero

- [x] 3.1 En `Board.jsx`, despachar los clics táctiles con `resolveTap`: enfocar con `handleHover`, mover y atacar con los moves y eventos del tutorial de siempre, y limpiar el foco táctil al actuar, al cambiar la selección y al cambiar el turno; verificar en la emulación táctil que tocar un enemigo enseña el pronóstico sin atacar y que un segundo toque ataca una sola vez
- [x] 3.2 Verificar en la emulación táctil el pronóstico «tras moverse» (casilla marcada, sin moverse), el mover con dos toques, el cambiar de objetivo sin atacar, el cancelar con doble toque en casilla vacía y el consultar unidades en el turno de la IA

## 4. Diseño compacto

- [x] 4.1 Aplicar `game--compacta` con `compact` y escribir el CSS de design.md, decisión 4: encabezado oculto, `.game__layout` sin envolver a `100svh`, lienzo ajustado al alto, panel en columna desplazable; verificar a 844 × 360 que el tablero se ve entero, la página no se desplaza y «Fin de turno» está visible
- [x] 4.2 Renderizar `TurnBanner` también sobre el tablero (esquina superior izquierda) y mostrar uno u otro según el diseño; verificar a 844 × 360 que no tapa casillas del cerro y que a 1280 × 800 sigue en el encabezado
- [x] 4.3 Limitar el alto de la pantalla de título y revisar a 844 × 360 el título, el informe, la pausa, los ajustes, los créditos y la pantalla de final; verificar que todos se leen enteros desplazándose dentro y que sus botones se pueden pulsar

## 5. Aviso para girar

- [x] 5.1 Crear `RotateNotice` (texto en `src/content/historia.js`), renderizarlo con `rotate` y sumarlo a `paused` (Escape y Espacio tampoco actúan); verificar en la emulación táctil en vertical (390 × 844) que tapa la partida y que, girando a mitad del turno de la IA, esta se detiene y luego sigue

## 6. Textos táctiles

- [x] 6.1 Añadir `textTouch` a los consejos de `src/content/tutorial.js` que hablan de clic o cursor y la ayuda táctil del informe en `src/content/historia.js`; elegirlos con `coarse` en `TutorialTip` y en el informe; verificar con una prueba que ningún texto táctil contiene «clic», «cursor», «Esc», «Espacio» ni «derecho», y que la lista de consejos y sus `completesOn` no cambian

## 7. Documentación y verificación

- [x] 7.1 Actualizar `AGENTS.md`: estructura (`touch.js`, `useDisplayMode.js`, `RotateNotice`), una sección «Móvil» con la detección, el foco táctil sobre `hoverIndex`, el diseño compacto y el aviso para girar, y la mención del encabezado en «Ventanas y flujo»; verificar leyendo que coincide con el código
- [x] 7.2 Probar con ratón a 1280 × 800 que nada cambió (hover, pronóstico, clic directo, clic derecho, Escape, Espacio) y probar en la emulación táctil de Chrome DevTools a 844 × 360 una ronda completa contra la IA
- [x] 7.3 Pedir al humano una prueba en un teléfono real en horizontal (tamaño de los rombos, barra del navegador, toque doble); anotar el resultado en el resumen
- [x] 7.4 Ejecutar `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate`; todos deben pasar
- [x] 7.5 Añadir en el `ROADMAP.md` (M5) la línea «Jugar en el teléfono en horizontal: modo táctil, diseño compacto y aviso para girar» y marcarla con `[x]`
- [x] 7.6 Archivar el cambio con `openspec-archive-change` (crea la capacidad `juego-en-movil` y modifica «Indicador de turno» y «Ventanas de la partida» en `interaccion-del-tablero`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos
