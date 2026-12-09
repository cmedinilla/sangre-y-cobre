## MODIFIED Requirements

### Requirement: Separación de responsabilidades
El renderizador SHALL limitarse a dibujar el estado que recibe (`G`, casillas alcanzables, objetivos, casilla seleccionada y casilla de vista previa) y a emitir eventos de clic, cursor y cancelación. MUST NOT importar reglas ni modificar el estado del juego.

#### Scenario: Clic en una casilla
- **WHEN** el jugador hace clic en una casilla
- **THEN** el renderizador avisa el índice al tablero de React, que decide qué hacer

## ADDED Requirements

### Requirement: Casilla de vista previa
Cuando recibe una casilla de vista previa, el renderizador SHALL marcarla con un contorno distinto del de la selección, los objetivos y las casillas alcanzables, y MUST quitar la marca cuando deja de recibirla.

#### Scenario: Pronóstico tras moverse
- **WHEN** el tablero de React pasa una casilla de vista previa
- **THEN** esa casilla se ve marcada hasta que el cursor deja al enemigo
