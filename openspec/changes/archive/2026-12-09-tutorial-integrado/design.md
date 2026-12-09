# Design

## Context

- `Board.jsx` ya concentra lo que hace el jugador humano: `handleCellClick` (seleccionar, mover, atacar), `handleWait`, `handleEndTurn`, y calcula `forecast` (con `fromMove` para el pronóstico tras moverse). El modo se elige en el informe (`startBattle`) y `handleRestart` lo reinicia todo.
- El panel lateral es una columna de `Window` (unidad, pronóstico, comandos, objetivo, registro). El informe es un `Modal` con los botones de modo; el encabezado ya usa un `Switch` de Materia UI para el sonido.
- Los textos de la partida viven en `src/content/historia.js`; la lógica pura de presentación ya tiene precedente en `src/board/unitInfo.js` con pruebas.
- No hay nada guardado en `localStorage` todavía.

## Goals / Non-Goals

**Goals:**
- Que el tutorial sea una capa encima del juego: no toca `src/game`, ni el renderizador, ni bloquea entradas.
- Que el orden y el avance de los consejos sean puros y se prueben sin React.

**Non-Goals:**
- Señalar casillas o unidades en el tablero.
- Un sistema general de misiones o logros.

## Decisions

### 1. Avance por eventos, no por inspección del estado

`Board.jsx` emite eventos simples cuando el humano actúa: `seleccionar`, `mover`, `actuar` (atacar o esperar), `finTurno`, `pronosticoTrasMover`, `seleccionarArtilleria` y `entendido:<id>`. Un reductor puro los registra por bando:

```js
// src/board/tutorial.js
initialTutorial() → { '0': [], '1': [] }          // eventos vistos por bando
recordEvent(state, player, event) → state          // inmutable, sin duplicados
currentTip(state, { player, round }) → tip | null  // primer consejo pendiente, o null si round > 3
```

Cada consejo de `src/content/tutorial.js` es `{ id, sides: ['0','1'], text, completesOn: '<evento>' | null, acknowledge? }`; con `acknowledge: true` es informativo, muestra «Entendido» y se completa con `entendido:<id>` (además de con su evento, si tiene). Un consejo está hecho si su evento está registrado para ese bando, así que una acción hecha antes de ver el consejo ya lo cuenta (escenario "Acción adelantada").

*Alternativa:* deducir el avance de `G` (`hasMoved`, `G.lastAction`). Se mezclarían las acciones de la IA y del otro humano, y `hasMoved` se reinicia cada turno. Los eventos explícitos salen de los handlers que ya existen.

`Board.jsx` decide si se muestra: tutorial activo, `humanTurn`, sin `gameOver` y sin diálogo abierto. `currentTip` solo mira bando y ronda.

### 2. Orden de los consejos

Comunes: `seleccionar` → `mover` → `actuar` → `finTurno`. Luego por bando:
- EEUU: `escalas` (informativo), `pronostico` (informativo; también se completa con `pronosticoTrasMover`), `objetivoEeuu` (informativo).

  `pronostico` era un consejo de acción, pero en la partida real ningún enemigo queda al alcance tras moverse hasta la ronda 6 o 7, así que se quedaba atascado y escondía el del objetivo. Se hizo informativo durante la implementación.
- México: `cobertura` (informativo), `artilleria` (`seleccionarArtilleria`), `objetivoMexico` (informativo).

Los textos describen solo reglas del juego (no historia) y reutilizan los nombres de la interfaz («Esperar», «Fin de turno», ★).

### 3. Preferencia en `localStorage`

Clave `sangre-y-bronce:tutorial`, valor `'on'` u `'off'`; sin valor cuenta como `'on'`. Lectura y escritura en `src/board/tutorialStorage.js` dentro de `try/catch` (modo privado o almacenamiento bloqueado: se sigue sin recordar). El informe muestra un `Switch` «Tutorial» junto a «Elige tu bando»; cambiarlo guarda la preferencia. «Cerrar tutorial» guarda `'off'`. `handleRestart` vuelve a `initialTutorial()`.

### 4. Presentación

`TutorialTip.jsx`: un `Window` con clase `tutorial-tip` arriba del panel lateral (antes de la ficha de la unidad, para que se lea primero), con título «Consejo N/M» del bando, el texto, «Entendido» en los informativos y «Cerrar tutorial». Colores del bando con las variables `--side-p0/p1` que ya existen. Sin animación propia.

## Risks / Trade-offs

- [El panel crece y empuja el registro hacia abajo] → El consejo es corto (≤ 2 líneas a 320 px) y desaparece tras la ronda 3. Se revisa en el navegador.
- [Un evento perdido deja un consejo atascado] → Todo consejo de acción tiene también fin natural: desaparece al terminar la ronda 3, y «Cerrar tutorial» siempre está.
- [Dos pestañas abiertas con preferencias distintas] → La preferencia se lee al cargar; la última escritura gana. Aceptable.
