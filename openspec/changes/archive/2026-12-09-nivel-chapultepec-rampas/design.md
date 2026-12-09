# Design

## Context

La revisión del nivel (`design/levels/castillo-de-chapultepec.md`) midió con `npm run sim` lo que pasa hoy:

- `stepCost` (`src/game/rules.js`) permite subir un nivel desde cualquier terreno. Las casillas `rampa` cuestan y cubren lo mismo que la planicie, así que el zigzag de la rampa es solo dibujo.
- Desde (3,1) y (8,1), la artillería no alcanza ninguna casilla de la ladera: los muros de su propio Castillo le tapan la vista. La IA la mueve en su primer turno.
- La IA (`src/game/ai.js`) mide el avance con distancia Manhattan (`advanceScore`).

Antes de escribir esta propuesta se probó todo el cambio en una copia del juego (en el scratchpad, no en el repo), con el motor real y la IA, y se midió con la misma simulación:

| Variante | IA contra IA | México pasivo |
| --- | --- | --- |
| Mapa actual | EEUU, ronda 10 | EEUU, ronda 8 |
| Solo acantilados | México por resistencia (la IA de EEUU se atasca) | EEUU, ronda 11 |
| Acantilados + rampas + artillería + IA por ruta | México por eliminación (EEUU pierde las 11 unidades) | EEUU, ronda 9 |
| Lo anterior + bosque junto a la puerta | **EEUU, ronda 11** | **EEUU, ronda 8** |

Sin oposición, con atascos entre aliados, EEUU llega al objetivo en la ronda 6 con el mapa actual y en la 7 con acantilados: el camino solo se alarga una ronda.

## Goals / Non-Goals

**Goals:**
- Que la rampa sea el camino real del ascenso y los muros, con escalas, la alternativa.
- Que la artillería empiece en casillas desde donde puede disparar a la ladera.
- Que la IA sepa rodear los acantilados.
- Mantener la partida ganable por los dos bandos dentro de 12 rondas, medido con `npm run sim`.

**Non-Goals:**
- Adelantar el primer contacto (sigue en la ronda 4), dar rol a los tiradores o hacer que la IA use escalas. La revisión lo pide; queda para otro cambio.
- Cambiar la línea de visión, el daño o el objetivo.
- Arte nuevo para los acantilados.

## Decisions

### 1. Regla del acantilado: «rampa con rampa, o muro»

Cambiar de nivel (subir o bajar) solo se permite si **las dos** casillas son `rampa` o si **una** es `muro`. Se aplica en `stepCost`, así que el movimiento, las rutas (`movePath`), los resaltados, el pronóstico tras moverse y la IA lo heredan sin cambios.

- *Por qué las dos y no una:* con «una de las dos», se podría subir de lado desde un bosque o una planicie a cualquier casilla de rampa. El borde de la rampa dejaría de ser borde.
- *Por qué el muro:* las escalas son la mecánica estrella y ya suben desde la franja 3 (altura 3) al muro (altura 4). Bajar de un muro al exterior también queda permitido.
- *Alternativas descartadas:*
  - Marcar los acantilados en los datos del mapa (una tercera capa de texto). Da más control, pero duplica información que ya dan el terreno y la altura.
  - Un indicador por terreno (`connectsLevels`). Lo mismo con más indirección, porque hoy solo hay dos terrenos que conectan niveles. Si aparece un tercero, se puede añadir el indicador entonces.
- **Ruptura:** las pruebas que suben por planicie con `makeState()` tienen que poner rampa en las dos casillas. La regla vale para cualquier mapa, no solo para Chapultepec.

### 2. Trazado

Solo cambian las filas 4–11 de `TERRAIN_ROWS` y dos posiciones de la artillería. Las alturas y los objetivos no cambian.

```
fila  actual          propuesto
  4   rb...==..bbr    rb..b==b.bbr   bosque en (4,4) y (7,4)
  5   bb..b==...br    bb..b==b.=br   bosque en (7,5); rampa este en (9,5)
  6   b...==...bbr    b....==..=br   rampa principal a x 5–6; rampa este
  7   bb.==..b..b.    bb.==..b.=b.   rampa este
  8   b..==..bb...    b..==..bb=..   rampa este
  9   .b.==...b...    .b.==...b=..   rampa este
 10   ..b.==..b...    ..b.==..b=..   rampa este
 11   ....==......    ....==...=..   rampa este (base en la franja 0)
```

Son las del prototipo medido; la tarea de calibración puede ajustarlas. (4,5) ya era bosque.

- **Rampa principal:** el paso de la franja 2 a la 3 era de una casilla, (5,6)–(5,5). Al mover la rampa de la fila 6 a x = 5–6 queda de dos, igual que los demás desniveles.
- **Rampa este (x = 9, filas 5–11):** una casilla de ancho, así que es más lenta para un grupo grande que la principal, pero está menos expuesta. Termina al pie de los muros este, en (9,5)→(9,4), donde las escalas tienen sentido. No llega a la puerta: no abre una segunda entrada al Castillo.
- **Artillería en (4,1) y (7,1):** cada pieza cubre 3 casillas de la ladera, en la boca de la puerta. Es donde la IA ya la colocaba sola. Se probaron también (4,0)/(7,0), con una casilla de ladera cada pieza, y (2,2)/(9,2), con 0 y 1.
- **Bosque junto a la puerta:** es la palanca de balance. Sin él, EEUU pierde las 11 unidades frente a la puerta. Da cobertura 1 a quien espera para entrar, sin bloquear la puerta.
- **Unidades de Línea avanzadas:** no cambian. Quitarlas o moverlas a (7,6) no cambió el ganador en el prototipo.

### 3. IA: avance por costo de ruta

`advanceScore` usa un mapa de costos hacia los objetivos: un Dijkstra hacia atrás desde las casillas objetivo, con `stepCost` de la unidad que decide e ignorando a las demás unidades. Se calcula una vez por unidad en `unitOptions`. Son 192 casillas, un costo despreciable al lado de `enemyThreats`.

- Usar el `stepCost` de la unidad hace que un Asalto con escalas vea el muro como camino y una infantería no, salvo que ya haya escala.
- Las casillas sin ruta al objetivo puntúan con un valor alto fijo. `PESO_AVANCE` (0.01) sigue por debajo de 1 punto de daño: el costo de ruta máximo del mapa ronda 40.
- *Alternativa descartada:* que la distancia cuente a las unidades. Haría que la IA rodee a sus propios aliados atascados, pero sus decisiones cambiarían con cada movimiento de cualquier unidad y serían más difíciles de probar.

### 4. Texto del informe

En `src/content/historia.js` se añade una línea a los controles: solo se cambia de franja por las rampas (o por los muros, con escalas). No es un texto histórico.

## Risks / Trade-offs

- **[Balance en el filo]** Cambiar una casilla cambia el ganador del IA contra IA (con y sin bosque junto a la puerta). → La tarea de calibración fija metas medibles con `npm run sim` y se revisa con partidas humanas antes del archivo. Si no se cumplen, se ajusta el trazado antes de tocar `units.js`.
- **[Una sola partida determinista]** La IA es determinista y juega una sola línea. El resultado IA contra IA es una señal, no una tasa de victoria. → Se miden también las partidas contra un bando pasivo, y se prueba a mano al menos una partida por bando.
- **[Embudo]** La rampa principal sigue siendo un pasillo de 2. → La rampa este reparte el tráfico, y la calibración mira las bajas de EEUU frente a la puerta.
- **[Legibilidad]** El jugador no ve dónde hay acantilado, solo que no puede ir. → Los resaltados de casillas alcanzables ya lo muestran y el informe lo explica. El arte de los bordes queda fuera de alcance.
- **[Pruebas existentes]** Las pruebas de movimiento con subidas en planicie fallarán. → Se actualizan en el mismo cambio y se añaden escenarios del acantilado.

## Calibración (tarea 4.1)

Con la implementación en el repo, `npm run sim` da lo mismo que el prototipo y cumple las metas sin ajustar el trazado:

| Medida | Antes | Después |
| --- | --- | --- |
| IA contra IA | EEUU, castillo, ronda 10 | EEUU, castillo, ronda 11 |
| Bajas en IA contra IA (EEUU / México) | 5 / 1 | 8 / 1 |
| México pasivo | EEUU, ronda 8 | EEUU, ronda 8 |
| EEUU pasivo | México, resistencia | México, resistencia |
| Casillas de ladera a tiro de la artillería | 0 y 0 | 3 y 3 |
| Primer ataque | ronda 4 | ronda 4 |
| Escalas colocadas | 0 | 0 |

El asalto es más caro para EEUU (más bajas, una ronda más), como se buscaba con una puerta que ahora es el camino obligado.

## Open Questions

- ¿Debe la IA de EEUU usar las escalas? En el prototipo colocó una en una variante y ninguna en la final. Queda para el cambio sobre el uso de escalas y el flanco oeste.
