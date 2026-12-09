# Nivel: Castillo de Chapultepec — revisión de diseño

> **Estado:** análisis, sin cambios de código. Cualquier mejora de comportamiento empieza como propuesta de OpenSpec (ver `AGENTS.md`).
> **Fecha:** 2026-12-09
> **Fuentes:** `src/game/maps/chapultepec.js`, `src/game/rules.js`, `src/game/units.js`, `src/game/ai.js`.
> **Método:** `npm run sim` (ver más abajo), lectura del código, una partida determinista IA contra IA, dos partidas contra un bando pasivo y un mapa de amenaza calculado con las reglas reales. Solo participó el rol de diseño de niveles; no hubo revisión narrativa, de arte, de accesibilidad ni de QA.

## Estado

El cambio de OpenSpec `nivel-chapultepec-rampas` aplicó las mejoras de prioridad alta: acantilados entre franjas, segunda rampa, artillería en (4,1) y (7,1), bosque junto a la puerta e IA que avanza por ruta. Las secciones «Datos medidos» y «Qué está mal» describen el mapa **anterior**; abajo, lo medido después.

| Medida (`npm run sim`) | Antes | Después |
| --- | --- | --- |
| IA contra IA | EEUU, castillo, ronda 10 | EEUU, castillo, ronda 11 |
| Bajas en IA contra IA (EEUU / México) | 5 / 1 | 8 / 1 |
| México pasivo | EEUU, ronda 8 | EEUU, ronda 8 |
| EEUU pasivo | México, resistencia | México, resistencia |
| Casillas de ladera a tiro de la artillería | 0 y 0 | 3 y 3 |
| Primer ataque | ronda 4 | ronda 4 |
| Escalas colocadas | 0 | 0 |
| Ataques de tiradores (IA contra IA) | 1 | 1 |

Prueba manual hecha (tarea 4.3 del cambio): quedan **dudas sobre las rampas**, sin concretar todavía; se dejan como están por ahora y conviene revisarlas en el próximo playtest.

Siguen abiertos: el primer contacto en la ronda 4, los tiradores casi sin disparar, las escalas sin usar y el objetivo que se bloquea parqueando unidades.

## Resumen del nivel

| Dato | Valor |
| --- | --- |
| Tamaño | 12 × 16 casillas, fila 0 = cima |
| Alturas | 0 (filas 11–15), 1 (8–10), 2 (6–7), 3 (4–5), 4 (0–3) |
| Muros | Fila 3, x = 1–4 y 7–9 |
| Puerta | Rampa en (5,3) y (6,3) |
| Objetivo | Caballero Alto: (5,1) y (6,1) |
| Límite | 12 rondas; EEUU juega primero |
| México (8) | 2 Artillería, 3 Cadetes, 3 Línea |
| EEUU (11) | 5 Infantería, 3 Tiradores, 3 Asalto con escalas |

## Datos medidos

Se reproducen con `npm run sim` (texto) o `npm run -s sim -- --json` (para comparar antes y después de un cambio). El tiempo de llegada sin oposición se midió aparte y el comando no lo incluye.

### Partidas simuladas

| Partida | Resultado | Ronda |
| --- | --- | --- |
| IA contra IA | Gana EEUU (ocupa el Castillo) | 10 |
| México pasivo (solo espera) | Gana EEUU (ocupa el Castillo) | 8 |
| EEUU pasivo | Gana México (resistencia) | 13 |

- El primer ataque de la partida IA contra IA ocurre en la **ronda 4**.
- Los tiradores de EEUU hicieron **1 ataque** en toda la partida IA contra IA.
- Desde el turno 2, la IA de México coloca cadetes **sobre las casillas objetivo** (5,1) y (6,1).
- **Ninguna escala colocada** en las tres partidas.

Es una sola partida determinista por caso: indica tendencias, no sustituye pruebas con jugadores.

### Tiempo de llegada sin oposición

| Unidad | Rondas hasta el objetivo |
| --- | --- |
| Asalto con escalas | 6–7 |
| Infantería US | 7 |
| Tirador | 11 |

Ruta voraz que ignora bloqueos entre aliados: es un mínimo aproximado.

### Cobertura inicial de la artillería

Desde (3,1) y (8,1), las piezas pueden atacar 19 y 15 casillas respectivamente (sin contar peñascos), todas dentro del Castillo, sobre los muros o en la cima de la puerta. **Ninguna casilla de la ladera (fila 4 o más) queda a tiro**: los muros de México bloquean la vista de su propia artillería. En las simulaciones, la IA las mueve a (4,1) y (7,1) en su primer turno.

### Mapa de amenaza

Daño máximo combinado que los 8 defensores, desde sus posiciones iniciales y moviéndose si hace falta, pueden hacer en un turno a un Asalto con escalas (12 HP, defensa 2) en cada casilla. `W` = muro, `##` = peñasco. Es el peor caso: supone que todos concentran el fuego.

```
      0   1   2   3   4   5   6   7   8   9  10  11
 0   ##   5   5   2   9  14  14   7   2   5  ##  ##
 1   ##   5   2   4   9  16  16   9   2   2  ##  ##
 2   ##   7   9   2   7  17  17   9   2   7  ##  ##
 3   ##   6W 15W 15W 16W 19  22  16W 12W 12W ##  ##
 4   ##   6   8   8   7  16  16   4   4   3   3  ##
 5    2   6   8   8   9  14   8   8   4   4   3  ##
 6    3   4   5  10   9  14  14   5   5   4   0  ##
 7    3   3   4   8   8   8   4   3   4   0   0   0
 8    3   5   5   5   5   0   0   0   0   0   0   0
 9    0   3   4   4   0   0   0   0   0   0   0   0
10    0   0   3   0   0   0   0   0   0   0   0   0
11–15: 0 en todas las casillas
```

## Qué funciona

- **Silueta legible.** Cuatro franjas de altura, los muros de la fila 3, los peñascos a los lados y el Castillo arriba se leen como «subir y tomar la fortaleza».
- **Asimetría con sentido.** La puerta de 2 casillas es el único acceso sin escalas; eso justifica el tipo Asalto con escalas y la mecánica de colocar escalas.
- **Presupuesto de rondas sano.** Llegar sin oposición toma 6–7 rondas de 12: hay margen para combatir, pero no para perder el tiempo.
- **Resultado abierto.** IA contra IA, EEUU gana en la ronda 10: dos rondas antes del límite, ni paseo ni imposible.
- **Flanco oeste.** El muro (1,3) solo recibe 6 de daño máximo, frente a 15–16 en los muros centrales: un punto débil que premia explorar.

## Qué está mal (por gravedad)

### 1. La rampa es decorativa

`stepCost` no distingue `rampa` de `planicie`: ambas cuestan 1, no dan cobertura y subir un nivel es legal en cualquier columna. El zigzag de rampa de las filas 4–13 no canaliza nada; las unidades suben casi en línea recta por x = 5–6 porque es el camino más corto. El único cuello de botella real es la puerta de la fila 3.

### 2. Despliegue inicial de la artillería inútil

Ver «Cobertura inicial de la artillería». La pieza nace sin poder disparar a la ladera, y la IA corrige el despliegue en el primer turno. Un jugador humano que no la mueva tiene dos unidades muertas.

### 3. Zona de muerte y ladera vacía

La puerta y su entrada ((5,3), (6,3), (5,4), (6,4)) reciben 16–22 de daño: pisarlas es morir para cualquier unidad de EEUU (máximo 15 HP). Casi toda la ladera desde la fila 9 recibe 0. El ritmo queda en «caminar sin riesgo y luego entrar al triturador».

### 4. Tres rondas sin contacto

El primer ataque llega en la ronda 4: un 25 % de la partida sin interacción, justo cuando el tutorial está activo.

### 5. Los tiradores casi no aportan

Los muros bloquean la línea de visión, así que desde la fila 4 no se puede disparar al Castillo; solo queda la puerta o un muro con escala. Además tardan 11 rondas en llegar. Son 3 de las 11 unidades de EEUU.

### 6. El objetivo se bloquea parqueando unidades

No se puede entrar a una casilla ocupada. Si México pone unidades sobre (5,1) y (6,1), «ocupar el Caballero Alto» se convierte en «eliminar a quien esté encima».

### 7. La mecánica estrella apenas se usa

En las tres partidas simuladas no se coloca ninguna escala: con la IA actual la puerta es más barata que las escalas, y nada en el mapa empuja a usarlas. El flanco oeste débil no se señala.

### 8. Menores

- Las tres unidades de Línea fuera del Castillo ((4,4), (7,4), (2,6)) quedan como carnada: con México pasivo son las primeras en caer.
- El Castillo tiene 27 casillas para 8 defensores; gran parte es espacio muerto.

## Mejoras propuestas

| Prioridad | Cambio | Efecto esperado | Riesgo |
| --- | --- | --- | --- |
| Alta (hecho) | Acantilados entre franjas: el cambio de nivel solo se cruza por casillas `rampa` | La rampa se vuelve el camino real y las escalas ganan valor como alternativa | Embudo de 2 casillas durante todo el ascenso; quizá ensanchar o añadir una segunda rampa |
| Alta (en parte: recolocada; la vista sobre los muros no cambió) | Artillería en (4,1)/(7,1) o en las almenas; revisar si los muros deben bloquear la vista de quien está detrás y más alto | Fuego útil desde la ronda 3 | Puede volver la ladera demasiado letal; volver a simular |
| Media | Plataformas o bosque con cobertura a media ladera (filas 6–8) y un puesto avanzado de México | Contacto antes de la ronda 4 y decisiones antes de la puerta | Más bajas tempranas para EEUU |
| Media | Rol claro para los tiradores: balcón elevado o disparo por encima del muro | Que las 11 unidades importen | Toca reglas de visión (spec `combate`) |
| Media | Señalar o recompensar el flanco oeste (1,3) | Uso de la mecánica de escalas | Que se vuelva la única ruta óptima |
| Baja | Objetivo que no pueda bloquearse parqueando una unidad (por ejemplo, contar adyacencia o control al final de ronda) | Victoria menos binaria | Cambia `turnos-y-victoria` |
| Baja | Castillo de 2 filas o patio interior | Menos espacio muerto | Cambia distancias al objetivo |

Cada cambio debe volver a medirse con las mismas tres partidas y el mapa de amenaza.

## Lista para playtest

- ¿En qué ronda ocurre el primer combate? Objetivo: 2–3.
- ¿Cuántos jugadores de EEUU intentan una escala antes de la ronda 8?
- ¿Cuántos ataques hacen los tiradores por partida?
- ¿Cuántas rondas sobran al ganar EEUU? Objetivo: 1–3.
- ¿El jugador de México mueve la artillería en su primer turno sin que se lo indiquen?
- ¿Alguien encuentra el flanco oeste sin ayuda?

## Pendiente de revisar

- **Fidelidad histórica** del trazado (puerta, Caballero Alto, accesos): por verificar contra fuentes. No se revisaron `src/content/historia.js` ni `docs/ART_DIRECTION.md`.
- **Lectura visual** en el navegador (¿se distinguen la puerta y los muros escalables?).
- **Accesibilidad** de los resaltados de amenaza y objetivo.
- **Varias partidas con humanos**: la IA es determinista y no explora estrategias de flanco.
