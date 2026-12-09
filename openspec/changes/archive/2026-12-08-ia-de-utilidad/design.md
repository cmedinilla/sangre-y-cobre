# Design

## Context

Las reglas viven en `src/game/rules.js` como funciones puras (`reachableCells`, `canAttack`, `computeDamage`, `attackTargets`) y los moves de `ChapultepecGame.js` las usan para validar. `canAttack` lee `attacker.position` y `attacker.hasMoved`, así que para evaluar "atacar desde otra casilla" hay que hacerlo sobre un estado hipotético. El daño es determinista, lo que permite puntuar opciones sin simular azar. Ver `proposal.md` para el porqué; los requisitos están en `specs/ia-enemiga/spec.md`.

## Goals / Non-Goals

**Goals:**
- Un módulo puro `src/game/ai.js` sin React, Pixi ni DOM, que reutiliza las funciones de `rules.js` (no duplica reglas).
- Una API pequeña que el futuro modo un jugador pueda llamar acción por acción.
- Tiempo de decisión imperceptible en el mapa de 12 × 16 con 19 unidades.

**Non-Goals:**
- Simular el turno completo dentro de la IA o mirar más de un turno adelante.
- Integrarse con `ai: { enumerate }` de boardgame.io (pensado para bots MCTS/aleatorios).

## Decisions

### API: una acción a la vez
`chooseAction(G, playerID)` devuelve `{ unitId, moveTo, targetId }` (`moveTo` y `targetId` pueden ser `null`) o `null` si no quedan unidades sin actuar. Quien la llama traduce: `moveUnit(unitId, moveTo)` si hay `moveTo`, luego `attack(unitId, targetId)` o `wait(unitId)`, y vuelve a pedir acción con el estado nuevo.

- *Por qué:* al recalcular sobre el estado real tras cada acción, la IA ve las bajas y los movimientos anteriores sin tener que reimplementar los moves para simular. También encaja con animar acción por acción (tercera tarea de M3).
- *Alternativa descartada:* `planTurn(G)` que devuelva todas las acciones del turno; obliga a simular los moves dentro de la IA y duplicar su lógica.

### Elección greedy entre todas las unidades
En cada llamada se evalúan todas las unidades sin actuar y se elige el par (unidad, opción) con mayor utilidad. Así actúa primero quien tiene el mejor golpe (p. ej. la artillería remata antes de que la infantería se exponga).

### Estado hipotético
Para cada casilla candidata se usa una copia superficial: `{ ...G, cells: copia con la unidad movida, units: { ...G.units, [id]: { ...unit, position, hasMoved: moveTo !== null } } }`. Con eso `attackTargets` y `computeDamage` aplican tal cual las reglas de alcance, línea de visión, altura, cobertura y artillería pesada. `G` nunca se muta (requisito de acciones legales).

### Función de utilidad
`utilidad = dañoHecho + bonoEliminar − PESO_RIESGO[bando] × riesgo + PESO_AVANCE × avance`

- `dañoHecho = min(computeDamage, hp del objetivo)`; `bonoEliminar` constante si el objetivo cae.
- `riesgo`: suma, para cada enemigo vivo (sin contar al que esta opción elimina), del mayor daño que podría hacer a la unidad en la casilla candidata desde su posición actual o desde cualquier casilla de `reachableCells` del enemigo. Los alcances enemigos se calculan una vez por llamada, no por casilla; es una aproximación (ignora que nuestra unidad movida podría bloquearles el paso).
- `avance`: menos la distancia Manhattan a la casilla objetivo más cercana, con peso pequeño (< 1/distancia máxima) para que solo desempate entre opciones de igual daño y riesgo. Aplica a ambos bandos: EEUU avanza y México se mantiene cerca del Castillo.
- Si EEUU puede terminar en una casilla objetivo, esa opción recibe utilidad infinita.
- `PESO_RIESGO` es un objeto por bando: México 1, EEUU 0 (ver la decisión siguiente).
- Las constantes (`BONO_ELIMINAR`, `PESO_RIESGO`, `PESO_AVANCE`) van exportadas al inicio de `ai.js`, como el balance de `rules.js`.

### Riesgo por bando: EEUU no lo pesa
Con un único peso de riesgo, la partida IA contra IA en Chapultepec terminaba siempre en resistencia de México con 0 ataques: la infantería de EEUU solo entra por la puerta, que los cadetes bloquean, y cualquier peso de riesgo > 0 (se probaron de 0.25 a 1) hace que esperar fuera de alcance puntúe más que entrar a combatir. Subir `PESO_AVANCE` (hasta 2 por casilla) tampoco lo cambiaba. Con riesgo 0 para EEUU y 1 para México, EEUU toma el Castillo en la ronda 10 tras 38 ataques y 6 bajas.

- *Por qué:* encaja con la batalla asimétrica (el atacante acepta bajas para tomar el cerro; el defensor conserva sus tropas) y los dos bandos pueden ganar.
- *Alternativas descartadas:* subir `PESO_AVANCE` (no rompe el bloqueo de la puerta); contar solo la amenaza mayor en lugar de la suma (más experimentación sin garantía de que EEUU cruce la puerta).

### Desempate estable
Se recorren unidades por id ordenado, casillas por índice creciente (la actual primero) y objetivos por id ordenado; solo se reemplaza la mejor opción si la nueva es estrictamente mayor. Sin `Math.random`.

## Risks / Trade-offs

- [El riesgo cuenta a todos los enemigos como si atacaran a esta unidad] → Sobreestima el peligro y puede volver pasiva a la IA; `PESO_RIESGO` es ajustable y la partida IA contra IA sirve para detectarlo.
- [EEUU sin peso de riesgo puede lanzar unidades a ataques suicidas] → Es aceptable para una IA de asalto; el daño hecho sigue eligiendo el mejor golpe. Si se ve torpe en el modo un jugador, probar un peso pequeño junto con un avance que mida el camino real.
- [La IA contra sí misma gana EEUU en la ronda 10: el balance del escenario depende de los pesos] → La prueba IA contra IA solo exige que la partida termine sin acciones inválidas, no un ganador concreto.
- [Costo: unidades × casillas × enemigos × casillas enemigas con línea de visión] → Del orden de decenas de miles de `canAttack` por acción; aceptable. Si se nota, precalcular por enemigo un mapa casilla → daño máximo.
- [La copia superficial de `G` depende de qué campos leen las reglas] → Las pruebas de opciones (mover y atacar, artillería) lo cubren; si `rules.js` empieza a leer otro campo mutable, la prueba falla.
