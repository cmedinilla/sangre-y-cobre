# Proposal

## Why

La IA de utilidad (`chooseAction` en `src/game/ai.js`, spec `ia-enemiga`) ya decide acciones legales, pero la demo solo se puede jugar con dos personas en la misma pantalla. Para que alguien juegue solo la demo de Kickstarter hace falta que elija bando y que la IA mueva el otro. Este cambio cubre la segunda tarea del hito **M3 — IA enemiga** del `ROADMAP.md`: "Modo un jugador: el jugador elige bando y la IA controla el otro".

## What Changes

- El informe de misión inicial ofrece tres formas de empezar: **defender como México**, **atacar como EEUU** o **dos jugadores** en la misma pantalla (el modo actual, que se conserva).
- En un jugador, cuando le toca al bando de la IA, esta juega sola su turno acción por acción con las decisiones de `ia-enemiga`, hasta que el turno pasa al humano o termina la partida.
- Durante el turno de la IA el jugador no puede seleccionar unidades, esperar ni terminar el turno; el encabezado indica que la IA está jugando. Sí puede consultar el panel, el informe y el contexto histórico.
- El panel "Objetivo" muestra el objetivo del bando del jugador humano en un jugador (en dos jugadores, el del bando en turno, como hoy).
- "Jugar de nuevo" vuelve al informe para elegir otra vez el modo.
- Nueva función pura en `src/game/ai.js` que traduce la decisión de la IA en un solo move a la vez, y termina primero la acción de una unidad que la IA ya movió.

## Capabilities

### New Capabilities
- `modo-de-juego`: elección entre un jugador (con bando) y dos jugadores, cómo juega la IA su turno y qué puede hacer el humano mientras tanto.

### Modified Capabilities
- `interaccion-del-tablero`: el requisito "Ventanas de la partida" cambia: cerrar el informe ya no inicia la batalla por sí solo; al empezar hay que elegir modo, y "Jugar de nuevo" vuelve a esa elección.

## Impact

- `src/board/Board.jsx` (y `Board.css` si hace falta): elección de modo en el informe, efecto que despacha los moves de la IA, bloqueo de la entrada y del menú en su turno, indicador en el encabezado.
- `src/game/ai.js` y `src/game/ai.test.js`: función pura del siguiente move de la IA y sus pruebas.
- `src/content/historia.js`: textos de la elección de modo, si se agregan al informe.
- Sin dependencias nuevas, sin cambios en reglas, moves ni en `ChapultepecGame.js`.
- `ROADMAP.md`: marcar la segunda tarea de M3.

### Fuera de alcance

- Retraso visible entre acciones y animaciones del turno de la IA (tercera tarea de M3). En este cambio la IA juega su turno tan rápido como el navegador despache los moves.
- Elegir dificultad o guardar el modo elegido entre sesiones.
- Jugar en línea contra otra persona (p. ej. con el servidor de boardgame.io y Socket.IO): queda como tarea aparte en M5 del `ROADMAP.md`. El modo "Dos jugadores" de este cambio es solo en la misma pantalla.
- Cambios en la IA (`chooseAction`, pesos) o en el balance.
- Tutorial y menú principal (M4).
