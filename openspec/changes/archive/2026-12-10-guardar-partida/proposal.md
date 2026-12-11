## Why

Una batalla de Chapultepec dura hasta 12 rondas y hoy se pierde entera al recargar o cerrar la pestaña. Para una demo que se juega en el navegador (y que se va a publicar en itch.io), poder dejarla y retomarla es lo mínimo esperable. Avanza el hito **M5 — Distribución** del `ROADMAP.md` («Guardar la partida en `localStorage`»).

## What Changes

- La partida en curso se guarda sola en `localStorage` después de cada acción y de cada cambio de turno, junto con el modo de juego (bando de la IA o dos jugadores). Hay una sola partida guardada.
- La pantalla de título muestra «Continuar» (con la ronda y el modo) cuando hay una partida guardada válida; al elegirla, la batalla sigue en el mismo turno, con el mismo registro de combate, sin pasar por el informe.
- La partida restaurada aparece tal cual, sin animar la última acción ni hacer sonar sus efectos.
- «Salir al menú» ya no descarta la partida: la deja guardada para continuarla. **BREAKING** (de comportamiento): cambia el texto de su confirmación.
- La partida guardada se borra al terminar la batalla (victoria o derrota). «Nueva partida» y «Reiniciar batalla» la sustituyen por la nueva en cuanto empieza.
- Un guardado ilegible, de otra versión del formato o de otro mapa se ignora y se borra; sin almacenamiento disponible el juego funciona igual, sin «Continuar».
- El cliente de boardgame.io pasa de `boardgame.io/react` a un envoltorio propio sobre el cliente de `boardgame.io/client`, para poder leer el estado completo y restaurarlo.

Fuera de alcance:

- Varias ranuras, guardar o cargar a mano, exportar o importar partidas.
- Guardar en la nube o entre dispositivos; partidas en línea.
- Guardar el progreso del tutorial (al continuar en las rondas 1–3 los consejos pueden repetirse), la selección o el anuncio pendiente de la IA.
- Migrar guardados entre versiones del formato: uno antiguo simplemente se descarta.
- Deshacer o repetir jugadas.

## Capabilities

### New Capabilities
- `guardado-de-partida`: cuándo se guarda la partida en curso, qué se guarda, cómo se continúa, cuándo se borra y qué pasa con guardados inválidos o sin almacenamiento.

### Modified Capabilities
- `menus-y-pantallas`: la pantalla de título gana «Continuar» cuando hay partida guardada; «Salir al menú» conserva la partida en vez de descartarla.

## Impact

- `src/App.jsx`: deja `Client` de `boardgame.io/react` y monta un envoltorio propio (nuevo, en `src/board/`) que crea el cliente de `boardgame.io/client`, se suscribe a él y pasa al tablero las mismas props más las de guardado.
- Nuevo `src/board/saveStorage.js` (lectura, validación y escritura del guardado, puro salvo `localStorage`, con pruebas).
- `src/board/Board.jsx`: guardar tras cada estado con modo elegido, «Continuar», borrar al terminar, `exitToTitle` sin descartar.
- `src/board/TitleScreen.jsx` y `src/content/historia.js`: opción «Continuar» y textos.
- Dependencia en una API interna de boardgame.io (`client.store` y la acción `SYNC`, la misma que usa su panel de depuración): se fija `boardgame.io` a `0.50.2` y una prueba lo vigila.
- Specs: nuevo `guardado-de-partida`; delta en `menus-y-pantallas`. `AGENTS.md` (estructura y flujo de ventanas) y `ROADMAP.md`.
