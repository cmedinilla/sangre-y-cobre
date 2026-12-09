# Proposal

## Why

Hoy las dos facciones las mueve un humano, y el hito **M3 — IA enemiga** del `ROADMAP.md` pide un rival automático. Este cambio cubre su primera tarea, "IA de utilidad simple: evaluar las casillas alcanzables y elegir la que maximiza daño hecho menos daño recibido": el cerebro que decide, sin todavía conectarlo a la interfaz. Es la base de las otras dos tareas de M3 (modo un jugador y animación de los turnos de la IA).

## What Changes

- Nueva lógica pura en `src/game` que, dado el estado `G` y un jugador, decide la siguiente acción de una de sus unidades: a qué casilla moverse (o quedarse) y a quién atacar (o esperar).
- Cada opción (casilla alcanzable × objetivo atacable desde ahí) se puntúa con una **función de utilidad**: daño hecho (limitado a la vida del objetivo, con bono por eliminarlo) menos el daño que los enemigos podrían hacerle en esa casilla en su próximo turno, más un término pequeño de posición respecto a las casillas objetivo para que la IA no se quede quieta cuando no hay combate.
- Ocupar una casilla objetivo siendo EEUU vale más que cualquier otra opción (gana la partida).
- La decisión es **determinista**: mismo estado, misma acción (desempates estables, sin azar), como el resto de las reglas.
- La IA solo propone acciones que los moves existentes (`moveUnit`, `attack`, `wait`) aceptan; no hay moves nuevos ni cambios en las reglas.
- Pruebas con `makeState()` y una partida completa IA contra IA en el mapa de Chapultepec que termina sin acciones inválidas.

## Capabilities

### New Capabilities
- `ia-enemiga`: cómo decide la IA las acciones de un bando (función de utilidad, legalidad, determinismo y fin de turno).

### Modified Capabilities
<!-- Ninguna: las reglas de movimiento, combate y turnos no cambian. -->

## Impact

- Código nuevo: `src/game/ai.js` y `src/game/ai.test.js`. Sin cambios en `rules.js`, `ChapultepecGame.js` ni en la UI.
- Posibles constantes de peso de la utilidad, que son balance y viven en el módulo de la IA junto a las de `rules.js`.
- Sin dependencias nuevas.
- `ROADMAP.md`: marcar la primera tarea de M3.

### Fuera de alcance

- Modo un jugador, elección de bando y conectar la IA al cliente o al `Board.jsx` (siguiente tarea de M3).
- Retrasos y animaciones de los turnos de la IA (tercera tarea de M3).
- Planificación coordinada entre unidades, búsqueda en árbol (MCTS) o anticipar más de un turno.
- Niveles de dificultad y azar en las decisiones.
- Cambios de balance en `units.js` o en las reglas de combate.
