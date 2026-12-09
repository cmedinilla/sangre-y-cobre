# Dirección de arte — Sangre y Bronce: 1847

![Figuras y retratos de las seis unidades](art/unidades.png)

*Generado con `node scripts/render-sprites.mjs` a partir de `src/art/sprites.js`.*

## Decisión: pixel art

El juego usa **pixel art de resolución baja con contorno oscuro**, al estilo de los tácticos de PlayStation (*Final Fantasy Tactics*, *Vandal Hearts*). Razones:

- **Coherencia con la interfaz.** Los menús usan Materia UI, que imita las ventanas de PSX. Un arte pintado a mano chocaría con esas ventanas.
- **Legible en el tablero isométrico.** A 64 px por casilla, un dibujo pintado se convierte en una mancha; el pixel art con contorno se sigue leyendo.
- **Producible por un equipo pequeño.** Los sprites son datos en el código (`src/art/sprites.js`), se versionan con git y un uniforme nuevo es una tabla de colores, no un dibujo nuevo.
- **Escala al Kickstarter.** Un artista puede reemplazar estas capas por hojas de sprites PNG sin tocar el motor: el renderizador solo pide una textura por tipo de unidad.

## Formatos

| Recurso | Tamaño nativo | Escala en pantalla | Dónde |
| --- | --- | --- | --- |
| Figura del mapa | 16 × 24 px | ×2 (32 × 48) | Tablero isométrico (PixiJS) |
| Retrato | 32 × 32 px | ×3 (96 × 96) | Panel de unidad (React) |
| Casilla | rombo 64 × 32, 14 px por nivel de altura | ×1 | `src/render/iso.js` |

Reglas:

- **Escalado entero y sin suavizado** (`scaleMode: 'nearest'`, `image-rendering: pixelated`). Nunca escalas fraccionarias.
- **Contorno de 1 px** en `outline` (`#1b1626`), no negro puro.
- **Luz desde arriba a la izquierda.** La sombra va a la derecha y abajo: en las caras laterales del terreno, la izquierda se oscurece al 72 % y la derecha al 55 %.
- **Máximo 3 tonos por material** (base, sombra y, solo si hace falta, luz).

## Paleta

Fuente única: `src/art/palette.js`. Ningún componente define colores de arte por su cuenta.

| Grupo | Colores | Uso |
| --- | --- | --- |
| Paño | `navy #26325f` / `navyShade #161d3d` | Casaca azul turquí, la usan **ambos** ejércitos |
| Vivos México | `scarlet #b8282e`, `crimson #8c1c2a` | Cuellos y puños; carmesí en artillería |
| Pantalones | `linen #dcd5c1` (México), `skyBlue #8fa9c9` (EEUU) | La diferencia más visible entre bandos |
| Metal | `brass #c9a13b`, `gold #e0b54a`, `bronze #c08f3e`, `steel #9aa3ad` | Placas, botones, cañón, bayonetas |
| Bandos | `mexico #3fae6a`, `usa #e07a2f` | Aros de la base, barras de vida, fondos de retrato |
| Terreno | `grass`, `forest`, `ramp`, `castleStone`, `wallStone`, `rock` | Tierra seca de septiembre y roca volcánica del cerro |

### Legibilidad entre bandos

Los dos ejércitos vestían de azul oscuro, así que el uniforme por sí solo no basta. Cada figura lleva tres marcas de bando:

1. **Aro en la base**: verde México o naranja EEUU.
2. **Barra de vida** del mismo color; se vuelve roja al 25 % o menos.
3. **Silueta**: México lleva chacó alto y rígido con pantalón blanco; EEUU, gorra de faena blanda con pantalón celeste.

## Uniformes de época

Son simplificaciones para 16 × 24 px. **Antes de producir el arte final hay que verificarlas con un historiador o con láminas de uniformología.** Las marcadas con † son licencias artísticas.

| Unidad | Tocado | Casaca y vivos | Pantalón | Equipo |
| --- | --- | --- | --- | --- |
| **Cadete** (Colegio Militar) | Chacó negro con placa dorada | Azul turquí, cuello y vivos rojos | Blanco | Fusil con bayoneta, correaje blanco cruzado. Sin bigote: son jóvenes |
| **Infantería de línea** (Permanentes / Activos) | Chacó con pompón rojo | Azul turquí, vivos rojos | Lienzo blanco de verano | Fusil con bayoneta |
| **Artillería** | Chacó con penacho carmesí | Azul turquí, vivos carmesí | Azul | Atacador y cañón de bronce; artillero veterano de barba cana |
| **Infantería US** | Gorra de faena azul (*forage cap*) | Chaqueta corta azul (*shell jacket*), vivos celestes | Celeste (*sky-blue kersey*) | Fusil, correaje blanco |
| **Tirador US** | Sombrero de ala ancha † | Verde oscuro con vivos amarillos † | Celeste | Rifle sin bayoneta, correaje negro |
| **Asalto con escalas** (*storming party*) | Pañuelo rojo † | Uniforme de infantería US | Celeste | Escala de asalto al hombro |

† **Tirador:** el verde es una licencia para que el tirador se distinga a primera vista. El Regimiento de Fusileros Montados, que combatió en Chapultepec, vestía de azul con vivos amarillos; hay que decidir si se mantiene la licencia.
† **Escalas:** los voluntarios de los *storming parties* iban con uniforme de infantería. El pañuelo rojo es una marca de juego.

## Retratos

- Busto de frente sobre un fondo radial del color del bando.
- Cada tipo de unidad tiene una cara distinta: cadete lampiño, línea con bigote, artillero con barba cana, infante US con patillas, tirador con bigote, escalador con barba. Así se reconoce la unidad sin leer el nombre.
- Más adelante: variantes de cara por unidad (dos o tres por tipo) y retratos de oficiales con nombre para los personajes históricos (los Niños Héroes, Bravo, Pillow, Quitman).

## Terreno

- Prismas isométricos: la cara superior se aclara con la altura (+8 % por nivel) para que el cerro se lea sin números.
- Detalles mínimos por tipo: pinos en el bosque, almenas y juntas de piedra en los muros, losas en el castillo, rocas en el peñasco, huellas en la rampa.
- La estrella dorada marca el Caballero Alto (objetivo) y las escalas se dibujan sobre el muro donde se colocaron.

## Animaciones y efectos (provisionales)

- Mientras no haya cuadros dibujados, las acciones se animan moviendo los sprites actuales en píxeles enteros, sin rotarlos ni escalarlos: pasos con un salto de 3 px, embestida de 8 px para el cuerpo a cuerpo, sacudida de 2 px al recibir el golpe.
- El golpe se ve como un destello de la silueta en blanco; la unidad que cae parpadea y se desvanece.
- Disparos: fogonazo amarillo pálido y humo gris de pólvora negra (`muzzleFlash`, `smoke` en la paleta), más grandes en la artillería.
- Número de daño en rojo (`damage`) con contorno oscuro, en la fuente pixel de la interfaz.

## Pendiente para el arte final

- [ ] Validar los uniformes con fuentes (ver la tabla).
- [ ] Animaciones de 2 a 4 cuadros: reposo, caminar, disparar, recibir daño y caer. Hoy se suplen con movimientos y efectos procedurales (ver "Animaciones y efectos").
- [ ] Orientación: hoy todas las figuras miran al espectador; el arte final necesita al menos dos direcciones (frente y espalda), reflejadas para las otras dos.
- [ ] Texturas de terreno en lugar de colores planos.
- [ ] Banderas: tricolor mexicana sobre el Castillo y estandarte de regimiento estadounidense.
