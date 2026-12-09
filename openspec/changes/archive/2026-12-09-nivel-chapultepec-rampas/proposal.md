# Proposal

## Why

La revisión del nivel ([`design/levels/castillo-de-chapultepec.md`](../../../design/levels/castillo-de-chapultepec.md)) encontró dos fallos de diseño. Primero, la rampa es decorativa: se puede subir de franja en cualquier columna, así que el ascenso no tiene forma. Segundo, la artillería de México empieza en casillas desde donde no alcanza ninguna casilla de la ladera. Conviene arreglarlo antes de las tiradas de dados (ADR 0001), para calibrar los dados una sola vez y sobre el mapa definitivo.

Avanza el hito **M2 — El nivel demo: Chapultepec** del `ROADMAP.md`.

## What Changes

- **Acantilados entre franjas.** Cambiar de altura solo estará permitido entre dos casillas de rampa, o al entrar o salir de un muro (escalas). En el resto del mapa, una diferencia de altura deja de poder cruzarse. **BREAKING** para cualquier mapa o prueba que suba por planicie o bosque.
- **Rampa principal de 2 casillas en cada desnivel.** Hoy el paso de la franja 2 a la 3 solo tiene una casilla, en (5,6)–(5,5). Se mueve la rampa de la fila 6 para que el paso tenga 2 casillas.
- **Segunda rampa** por el flanco este (columna x = 9, filas 5–11), de una casilla de ancho. Llega a la franja 3, al pie de los muros este, no a la puerta.
- **Artillería recolocada** de (3,1) y (8,1) a (4,1) y (7,1), desde donde cubre parte de la ladera.
- **Bosque a los lados de la puerta** en (4,4), (7,4), (4,5) y (7,5): cobertura para el asaltante al pie de los muros. Es la palanca de balance que compensa los dos cambios anteriores.
- **La IA avanza por ruta, no en línea recta.** Con acantilados, la distancia Manhattan al objetivo deja a la IA de EEUU atascada frente a un desnivel. Pasa a usar el costo de ruta real hasta el objetivo.
- **El informe de misión menciona las rampas** en los controles, para que el jugador sepa por dónde se sube.

## Capabilities

### New Capabilities
- `mapa-chapultepec`: trazado del escenario de Chapultepec. Franjas de altura, rampas, muros, puerta, despliegue inicial y objetivos. Hoy no lo describe ningún spec.

### Modified Capabilities
- `movimiento`: el requisito «Costo por terreno y por subida» pasa a prohibir el cambio de altura fuera de rampas y muros.
- `ia-enemiga`: el requisito «Avance hacia el objetivo» mide la cercanía por costo de ruta, no por distancia Manhattan.

## Impact

- **Código**:
  - `src/game/rules.js`: `stepCost`.
  - `src/game/maps/chapultepec.js`: terreno y despliegue.
  - `src/game/ai.js`: avance.
  - `src/content/historia.js`: texto de los controles.
- **Pruebas**: las de movimiento en `rules.test.js` que suben por planicie necesitan rampa, y hay pruebas nuevas para el acantilado, el muro y el avance por ruta.
- **Balance**: se mide con `npm run sim`. En un prototipo en el scratchpad, el conjunto completo da victoria de EEUU en la ronda 11 en IA contra IA, y México pasivo cae en la ronda 8. Sin el bosque junto a la puerta, gana México por eliminación. El resultado depende mucho de pocas casillas, así que la calibración es una tarea explícita.
- **Render**: no cambia. Las rampas ya tienen su color y el tablero ya resalta las casillas alcanzables. Señalar los acantilados con arte queda fuera.
- **Specs** afectados: `movimiento` y `ia-enemiga`, y uno nuevo: `mapa-chapultepec`.

## Fuera de alcance

- Tiradas de dados (ADR 0001).
- Cambiar la línea de visión sobre los muros y el objetivo no bloqueable (son reglas que se cruzan con los dados).
- Rol nuevo para los tiradores, puesto avanzado de México y adelantar el primer contacto: el prototipo sigue con el primer ataque en la ronda 4 y con los tiradores casi sin disparar.
- Señalar o recompensar el flanco oeste.
- Arte para los bordes de los acantilados.
- Fidelidad histórica del trazado: sigue «por verificar».
