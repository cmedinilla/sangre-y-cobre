# Proposal

## Why

Las cuatro piezas de la interfaz de la tarea **"Interfaz de juego en React"** del hito **M4 — Presentación** (`ROADMAP.md`) ya existen en forma básica en `src/board/Board.jsx`, pero no explican lo suficiente para una demo que alguien juega sin instrucciones:

- El **panel de unidad** muestra estadísticas, pero no si la unidad ya se movió o actuó, ni qué le da su casilla.
- El **pronóstico** muestra solo el daño y "(eliminado)". No dice por qué hace ese daño (altura, cobertura, defensa) y solo aparece si el enemigo está a tiro sin moverse.
- El **indicador de turno** dice la ronda y el bando, pero no cuántas unidades faltan por actuar, y el cambio de turno pasa desapercibido.
- El **registro** es una lista de textos sin distinguir bando ni tipo de suceso. Sus claves de React se desplazan cuando se llena (`key = G.log.length - i`).

El ejemplo del ROADMAP, "70% / 4 de daño", supone probabilidad de acierto. El combate es determinista (spec `combate`, "Daño determinista") y así se queda: decisión del usuario.

## What Changes

- **Panel de unidad:** estado de la unidad ("Puede moverse", "Ya se movió", "Ya actuó"), cobertura y altura de su casilla, y, para unidades a distancia, el aviso de +1 de alcance al disparar hacia abajo.
- **Pronóstico con desglose:** daño total con sus términos (ataque, base, altura, defensa, cobertura) y la vida del objetivo antes → después. Nueva función pura `damageBreakdown` en `src/game/rules.js` que `computeDamage` usa, para que el desglose y el daño real no puedan diferir.
- **Pronóstico tras moverse:** con una unidad seleccionada que aún no se movió, pasar el cursor sobre un enemigo que no está a tiro, pero que lo estaría desde alguna casilla alcanzable, muestra el pronóstico desde la mejor de esas casillas, que el tablero marca. Es solo información: el jugador sigue moviendo y atacando con dos clics.
- **Indicador de turno:** unidades por actuar del bando en turno (por ejemplo, "Por actuar 3/8") y un aviso breve sobre el tablero al empezar cada turno ("Ronda 3 · Turno de EEUU").
- **Registro de combate:** cada entrada sabe su tipo (ronda, ataque, caída, escala) y su bando. La lista se colorea por bando, destaca caídas y escalas, separa las rondas y usa claves estables. Los textos de las entradas no cambian.
- **ROADMAP:** el ejemplo "70% / 4 de daño" se reescribe para reflejar el pronóstico exacto.

## Capabilities

### New Capabilities
<!-- Ninguna -->

### Modified Capabilities
- `interaccion-del-tablero`: cambia "Panel de unidad y pronóstico" (estado y casilla en el panel; desglose y vida antes → después en el pronóstico). Nuevos requisitos: "Pronóstico tras moverse", "Indicador de turno" y "Registro de combate".
- `combate`: nuevo requisito "Desglose del daño" (los términos del daño, cuya suma con el mínimo de 1 es exactamente el daño aplicado).
- `render-isometrico`: "Separación de responsabilidades" incluye una casilla de vista previa entre lo que el renderizador recibe, y un requisito nuevo para dibujarla.

## Fuera de alcance

- Probabilidad de acierto o cualquier azar en el combate.
- Atacar con un solo clic moviéndose a la casilla del pronóstico (el pronóstico tras moverse es solo informativo).
- Tutorial, menú principal, pausa y pantallas de victoria y derrota (otras tareas de M4).
- Rediseño del layout o de los componentes de Materia UI; se usan los existentes (`Window`, `StatTable`, `Badge`, `Alert`, `Banner`).
- Diseño adaptable a móvil.

## Impact

- `src/game/rules.js` y `rules.test.js`: `damageBreakdown` y `bestAttackFrom` (mejor casilla alcanzable para atacar a un objetivo), puras y probadas.
- `src/game/ChapultepecGame.js` y su prueba: las entradas de `G.log` pasan de texto a `{ id, kind, player, text }`. Cambia la forma del estado; solo `Board.jsx` lo lee.
- `src/board/Board.jsx`, `Board.css` y quizá componentes nuevos en `src/board/` (panel, pronóstico, registro) para que `Board.jsx` no crezca más.
- `src/render/PixiCanvas.js` e `IsoBoard.jsx`: casilla de vista previa (`previewPosition`).
- `AGENTS.md` (forma de `G.log`, componentes nuevos), `ROADMAP.md`.
- Sin dependencias nuevas.
