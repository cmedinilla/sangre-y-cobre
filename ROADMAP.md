# Roadmap — Sangre y Bronce: 1847

Objetivo: una **demo de rebanada vertical** (una batalla completa, ~10–15 min, jugable contra IA) que sirva como base para una campaña de Kickstarter.

## La demo

**El asalto a Chapultepec, 13 de septiembre de 1847.** EEUU sube la colina con escalas; México resiste en el Castillo con los cadetes del Colegio Militar. La batalla es asimétrica:

- **EEUU gana** si toma el Castillo antes del turno N.
- **México gana** si resiste hasta el turno N.

## Estado actual

- [x] El turno nunca pasa: no hay `events.endTurn` ni botón de fin de turno, así que EEUU nunca juega.
- [x] `moveUnit` permite moverse a cualquier casilla vacía; no usa `movement`.
- [x] No hay combate: `attack`, `defense` y `range` no se usan.
- [x] `terrain` (colina/planicie) solo es visual; no afecta reglas.
- [x] No hay condición de victoria (`endIf`).
- [x] `src/game/move.js` y `src/render/PixiCanvas.js` están vacíos; PixiJS no está instalado.
- [x] Bug: con una unidad seleccionada, hacer clic en otra unidad propia no cambia la selección.
- [x] Restos de la plantilla de Vite (`App.css`, `hero.png`, `react.svg`) y nombre inconsistente ("patria-tactics").

## M0 — Limpieza

- [x] Borrar los restos de la plantilla de Vite (`App.css`, `hero.png`, `react.svg`).
- [x] Unificar el nombre del proyecto (Sangre y Bronce) en el README y en `ChapultepecGame.name`.
- [x] Crear `src/game/grid.js` con utilidades `index ↔ (x,y)`, vecinos y distancia.
- [x] Mover las estadísticas de las unidades a `src/game/units.js` y el mapa a `src/game/maps/chapultepec.js`.
- [x] Añadir Vitest y pruebas para las reglas del juego.

## M1 — Núcleo táctico jugable

- [x] **Fin de turno:** botón que llame a `endTurn`, y fin automático cuando todas las unidades ya actuaron.
- [x] **Acciones por unidad:** cada unidad mueve y ataca una vez por turno (`hasMoved` / `hasActed`).
- [x] **Movimiento real:** búsqueda de camino (BFS) con costo por terreno y bloqueo por unidades; resaltar las casillas alcanzables.
- [x] **Ataque:** validar `range`, resaltar objetivos y calcular daño (p. ej. `atk - def + modificadores`, mínimo 1).
- [x] **Elevación:** cambiar `colina/planicie` por una altura numérica (0–3). Atacar desde más alto da bonus de daño y alcance; subir cuesta más movimiento.
- [x] **Cobertura:** muros y árboles (ahuehuetes del bosque) que reducen el daño; línea de visión para los tiradores.
- [x] **Muerte de unidades** y condición de victoria (`endIf`).
- [x] Corregir el bug de selección; cancelar con clic derecho o Esc.
- [x] Ocultar el panel de depuración de boardgame.io fuera de desarrollo (`debug: false`).
- [ ] **Tiradas de dados (estilo D&D):** hoy el ataque y el daño son deterministas. Cambiarlos por una tirada de ataque (d20 + bono contra la defensa del objetivo: puede fallar) y una tirada de daño (dados por tipo de unidad), con críticos, para añadir azar. El pronóstico pasaría a mostrar probabilidad de acierto y rango de daño, y la IA a usar el daño esperado. Usar `random` de boardgame.io para que las tiradas sean reproducibles. → [docs/adr/0001-tiradas-de-dados.md](docs/adr/0001-tiradas-de-dados.md) (pendiente)

## M2 — El nivel demo: Chapultepec

- [x] Mapa de ~12×16 casillas: falda de la colina, bosque, rampa, muros y el Castillo arriba.
- [x] ~5 tipos de unidad con roles claros:
  - **México:** cadete, infantería de línea, artillería.
  - **EEUU:** infantería, tirador, unidad con escalas que puede trepar muros.
- [x] Una mecánica característica (bombardeo previo o escalas). Una sola regla única basta.
- [x] Objetivos asimétricos con contador de turnos.
- [x] Informe de misión antes de la batalla y epílogo histórico al terminar.
- [x] Sección de "Contexto histórico" dentro del juego.
- [x] Simulación de balance (`npm run sim`): partidas IA contra IA y contra un bando pasivo, mapa de amenaza y cobertura de la artillería. Revisión del nivel en [design/levels/castillo-de-chapultepec.md](design/levels/castillo-de-chapultepec.md).
- [x] Rampas y acantilados en Chapultepec: solo se cambia de altura por las rampas (o los muros con escalas), segunda rampa por el flanco este, artillería que cubre la ladera, bosque junto a la puerta y la IA avanzando por ruta. Probado a mano; quedan dudas sobre las rampas por revisar.

## M3 — IA enemiga

- [x] IA de utilidad simple: evaluar las casillas alcanzables y elegir la que maximiza daño hecho menos daño recibido.
- [x] Modo un jugador: el jugador elige bando y la IA controla el otro.
- [x] Retraso y animación en los turnos de la IA para que se entienda qué hizo.

## M4 — Presentación

- [x] Integrar PixiJS en `src/render/PixiCanvas.js` con vista **isométrica**.
- [x] Dirección de arte definida (pixel art o pintado a mano), paleta, uniformes de época y retratos de unidades. → [docs/ART_DIRECTION.md](docs/ART_DIRECTION.md)
- [x] Animaciones de mover, atacar, recibir daño y morir; números flotantes de daño.
- [x] Interfaz de juego en React:
  - [x] Panel de la unidad seleccionada (estado en el turno, altura y cobertura de su casilla).
  - [x] Pronóstico de ataque exacto con desglose ("-4 HP: ataque 4 + base 2 − defensa 2", vida antes → después), también desde la mejor casilla a la que podría moverse.
  - [x] Indicador de turno (unidades por actuar y aviso al cambiar de turno).
  - [x] Registro de combate (por bando, rondas como separadores, caídas y escalas destacadas).
- [x] Tutorial integrado en los primeros 2–3 turnos (consejos contextuales por bando en las rondas 1–3; se puede cerrar y se recuerda).
- [x] Audio: música de época (marchas, guitarra) y efectos de mosquete y cañón.
- [x] Menú principal, pausa y pantallas de victoria y derrota.
- [x] Velocidad ×1/×2/×4 y saltar el turno de la IA («Saltar turno» o Espacio); las esperas de la IA ya no se anuncian.
- [ ] Que el panel lateral quepa junto al tablero a 1280 px de ancho (hoy pasa debajo: tablero de 944 px + panel de 320 px).

## M5 — Distribución

- [ ] Desplegar la demo web en itch.io o en una URL propia.
- [x] Guardar la partida en `localStorage` (se guarda sola; «Continuar» en el título).
- [ ] Jugar en el teléfono en horizontal: modo táctil, diseño compacto y aviso para girar (falta probarlo en un teléfono real).
- [ ] Jugar en línea: partidas entre dos personas en red, p. ej. con el servidor de boardgame.io (`Server` y el transporte `SocketIO`), salas para invitar a un rival y elección de bando. Revisar antes las vulnerabilidades heredadas del servidor (`@koa/cors`).
- [ ] Analítica básica: cuántos terminan la batalla, duración de la partida y bando elegido.
- [ ] Más adelante: empaquetar para escritorio (Tauri o Electron) para Steam.

## M6 — Material para la campaña

- [ ] Página de Steam con lista de deseos **antes** de lanzar el Kickstarter.
- [ ] Tráiler de 60–90 s y GIFs del combate.
- [ ] Kit de prensa y ficha del juego: pitch, metas de la campaña y hoja de ruta.
- [ ] Comunidad activa antes del lanzamiento (Discord, TikTok, Reddit de historia y de juegos tácticos).

## Orden recomendado

**M0 → M1 → M3 → M2**, con M4 en paralelo cuando empiece el trabajo de arte. Primero una partida divertida con cuadros de colores contra la IA; después, invertir en Pixi y arte.
