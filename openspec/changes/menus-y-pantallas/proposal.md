## Why

Hito **M4 — Presentación** del ROADMAP: «Menú principal, pausa y pantallas de victoria y derrota». Hoy la demo abre directo en el informe de misión, no hay forma de pausar el turno de la IA ni de volver al inicio sin terminar la batalla, y el final es un diálogo con el epílogo que no dice si el jugador ganó o perdió. Para una rebanada vertical de Kickstarter la entrada y la salida de la partida tienen que verse como un juego terminado.

## What Changes

- **«Pulsa para empezar»** al cargar: el nombre del juego y una invitación; el primer clic o tecla crea el audio y abre el título.
- **Música del título**: un arreglo sintetizado de la *Marcha de Zacatecas* (dominio público; introducción y primera sección) suena en el título y en las ventanas antes de elegir bando, y hace un fundido cruzado al tema del bando al empezar la batalla.
- **Pantalla de título** tras «Pulsa para empezar»: el título del juego sobre el tablero difuminado y las opciones «Nueva partida» (abre el informe con la elección de bando), «Contexto histórico», «Ajustes» y «Créditos». El informe inicial gana «Volver al menú».
- **Ajustes**: una ventana con «Sonido», «Música» y «Tutorial», la misma desde el título y desde la pausa. Los interruptores del encabezado siguen ahí.
- **Pausa**: se abre con Escape (sin unidad seleccionada; si hay una, Escape primero la deselecciona) o con «Pausa» en el menú de comandos. Detiene la IA y bloquea el tablero. Opciones: «Continuar», «Informe de misión», «Contexto histórico», «Ajustes», «Reiniciar batalla» y «Salir al menú»; las dos últimas piden confirmación.
- **Menú de comandos**: «Informe de misión» y «Contexto histórico» pasan a la pausa; queda «Esperar», «Fin de turno» y «Pausa».
- **Pantallas de victoria y derrota**: titular «Victoria» o «Derrota» desde el punto de vista del jugador humano (en dos jugadores, «Victoria de <bando>»), estilo distinto para cada una, el epílogo actual y un resumen de la batalla: rondas jugadas, bajas de cada bando y escalas colocadas. Botones «Revancha» (mismo modo y bando, sin pasar por el informe), «Menú principal» y «Contexto histórico». **BREAKING** (de interfaz): desaparece «Jugar de nuevo»; lo sustituyen «Revancha» y «Menú principal».

## Capabilities

### New Capabilities
- `menus-y-pantallas`: pantalla de título, ajustes, créditos, pausa y pantallas de victoria y derrota.

### Modified Capabilities
- `interaccion-del-tablero`: el menú de comandos cambia y las ventanas de la partida empiezan en el título y terminan en la pantalla de final.
- `modo-de-juego`: con la pausa abierta la IA no actúa; durante su turno el panel y la pausa siguen disponibles.
- `tutorial`: el interruptor también está en Ajustes y el progreso se reinicia con «Revancha» y «Reiniciar batalla» en lugar de «Jugar de nuevo».
- `audio`: el escenario de reinicio pasa a «Revancha»; antes de elegir bando suena la música del título.

## Fuera de alcance

- Guardar y cargar la partida (M5, `localStorage`).
- Animaciones de entrada del título o fondos ilustrados nuevos: se reutiliza el tablero difuminado.
- Atenuar o pausar la música durante la pausa, y deslizadores de volumen.
- Créditos con nombres de personas: se listan el proyecto y las tecnologías; los nombres los añade un humano.
- Estadísticas más allá de rondas, bajas y escalas (daño total, MVP).

## Impact

- `src/board/Board.jsx`: estado de pantalla (título o partida) y de pausa, la IA se detiene en pausa, Escape abre la pausa, revancha y salida al menú.
- Componentes nuevos de presentación en `src/board/` (título, pausa, ajustes, créditos, pantalla de final) y estilos en `Board.css`.
- `src/board/battleSummary.js` (nuevo, puro y probado): resumen de la batalla y titular según el jugador.
- `src/content/historia.js`: textos del título, créditos (con la *Marcha de Zacatecas*, autoría y fecha por verificar) y titulares de final.
- `src/audio/melodies.js` (tema `titulo`) y `src/audio/useGameAudio.js` (música del menú).
- `src/ui/Modal.jsx`: acepta una clase para el estilo de victoria y derrota.
- `AGENTS.md` y `ROADMAP.md`.
