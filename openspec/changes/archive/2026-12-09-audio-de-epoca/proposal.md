# Proposal

## Why

La demo es muda salvo los clics de los menús de Materia UI. Para una rebanada vertical de Kickstarter el sonido pesa tanto como el arte: un disparo de mosquete o un cañonazo hacen que el ataque se sienta, y una música de fondo con carácter de cada bando (marcha para EEUU, guitarra para México) da identidad a la batalla. Este cambio avanza la tarea **"Audio: música de época (marchas, guitarra) y efectos de mosquete y cañón"** del hito **M4 — Presentación** de `ROADMAP.md`.

## What Changes

- **Todo el audio se sintetiza en código** con la Web Audio API: sin archivos de audio, sin licencias que revisar y con poco peso en el build. Encaja con el estilo PSX y pixel art.
- **Efectos de combate**, sincronizados con las animaciones de `G.lastAction`: disparo de mosquete (tiradores e infantería a distancia), cañonazo (artillería), golpe cuerpo a cuerpo (alcance 1), impacto en el objetivo, unidad que cae y pasos al moverse.
- **Música de fondo** en bucle, con un tema por bando: con sonido orquestal de RPG táctico (no chiptune): una marcha de metales, cuerdas, tambor militar y timbales para EEUU, y un vals de guitarra punteada, violín y cuerdas para México. Cambia con un fundido cruzado cuando cambia el bando en turno. Las melodías son composiciones originales "al estilo de" (no se afirma que sean piezas históricas).
- **Avisos cortos**: cambio de turno, escala colocada, y un tema de victoria o derrota en la pantalla final.
- **Controles**: el interruptor «Sonido» del encabezado sigue controlando los efectos (los de menú y los nuevos de combate); se añade «Música». Ambos se recuerdan en `localStorage`. La música no suena hasta que el jugador elige bando (los navegadores bloquean el audio sin un gesto del usuario).

## Capabilities

### New Capabilities
- `audio`: efectos de combate, música por bando, avisos, controles y su preferencia, y cómo se comporta el audio cuando no está disponible.

### Modified Capabilities
<!-- Ninguna: el renderizador no cambia; el audio lee las mismas acciones que ya se animan. -->

## Fuera de alcance

- Grabaciones reales o samples (CC0 u otros); se pueden añadir más adelante detrás de la misma interfaz.
- Controles de volumen (deslizadores); solo encendido y apagado.
- Audio posicional (paneo según la casilla) y voces.
- Afirmar que las melodías son piezas históricas concretas.
- Sonidos en el informe de misión o el contexto histórico más allá de los clics de menú que ya existen.

## Impact

- Nuevo: `src/audio/` con el motor (contexto de Web Audio, mezcla de efectos y música), las recetas de efectos, el secuenciador de música con las melodías en texto, y la lógica pura de qué sonidos dispara cada acción y cuándo (probada).
- `src/board/Board.jsx`: interruptor «Música», arranque del audio al elegir bando, avisos de turno, escala y final; `Board.css` si hace falta.
- `src/render/animations.js`: se exportan los instantes del golpe para sincronizar (sin cambiar las animaciones).
- `AGENTS.md`, `ROADMAP.md`.
- Sin dependencias nuevas.
