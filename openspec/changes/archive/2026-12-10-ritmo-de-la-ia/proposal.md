# Proposal

## Why

Esperar el turno de la IA desespera. Con los tiempos actuales de `Board.jsx` y `animations.js`, cada acción de la IA tarda unos 1,1 s (anuncio de 650 ms, la animación y al menos 450 ms de pausa). Como cada unidad suele hacer dos acciones (mover, y luego atacar o esperar), **un turno de México tarda unos 16 s y uno de EEUU unos 22 s**: en 12 rondas son 3–4 minutos solo mirando. Además, las esperas se anuncian y se pausan aunque no pase nada visible. Pesa en la demo y en los playtests del nivel.

Avanza el hito **M3 — IA enemiga** (ritmo de los turnos de la IA) y **M4 — Presentación** del `ROADMAP.md`.

## What Changes

- **Las esperas de la IA no se anuncian.** Cuando la IA hace esperar a una unidad, el move se aplica sin anuncio y sin pausa propia, una vez terminada la animación de la acción anterior.
- **Velocidad ×1, ×2 y ×4** en Ajustes, recordada entre visitas. Divide las pausas del turno de la IA y la duración de todas las animaciones del tablero, y los efectos de sonido siguen sincronizados. Por defecto, ×1 (igual que hoy).
- **«Saltar turno»** en el menú de comandos durante el turno de la IA, también con la tecla Espacio. Resuelve el resto del turno de la IA sin anuncios, sin animaciones y sin efectos de sonido, y deja el tablero en el estado final. El registro de combate sigue contando cada acción.
- La pausa sigue deteniendo a la IA, también si se pulsa durante un salto.

## Capabilities

### New Capabilities
<!-- Ninguna: todo encaja en capacidades existentes. -->

### Modified Capabilities
- `modo-de-juego`:
  - el ritmo del turno de la IA depende de la velocidad, y las esperas no tienen pausa propia;
  - el anuncio deja fuera las esperas;
  - la pausa de las animaciones se escala con la velocidad;
  - el menú permite «Saltar turno» durante el turno de la IA;
  - requisitos nuevos: velocidad del juego y saltar el turno de la IA.
- `render-isometrico`: requisitos nuevos para la velocidad de las animaciones y para las acciones saltadas sin animación.
- `audio`: los efectos siguen la velocidad y no suenan durante un salto.
- `menus-y-pantallas`: Ajustes incluye el selector «Velocidad».

## Impact

- **Código**:
  - `src/board/Board.jsx`: ritmo de la IA, salto, comando y tecla;
  - `src/render/animations.js`: duraciones escaladas;
  - `src/render/PixiCanvas.js` y `src/board/IsoBoard.jsx`: velocidad y modo instantáneo;
  - `src/audio/cues.js` y `src/audio/useGameAudio.js`: tiempos y silencio en el salto;
  - `src/board/SettingsDialog.jsx`: selector;
  - un módulo de preferencia de velocidad (como `src/audio/preferences.js`).
- **Pruebas**: `animations.test.js` y `cues.test.js` con velocidad, la preferencia, y la lógica pura que decide la siguiente pausa de la IA.
- **Sin cambios** en `src/game` ni en la IA: decide lo mismo, solo cambia cuánto se tarda en mostrarlo.
- Con «reducir movimiento» (`prefers-reduced-motion`) se mantiene lo que ya hay: nada se desplaza, a cualquier velocidad.

## Fuera de alcance

- Un control de velocidad en el encabezado; solo estará en Ajustes (el encabezado ya no cabe a 1280 px, ver M4 del `ROADMAP.md`).
- Saltar o acelerar el turno de otro humano en dos jugadores.
- Rebobinar o repetir el turno de la IA.
- Cambiar las decisiones de la IA o el balance.
- Atajos de teclado para otros comandos.
