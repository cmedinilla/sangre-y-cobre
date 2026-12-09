## ADDED Requirements

### Requirement: Esperar a las animaciones
En el turno de la IA, la pausa tras cada move SHALL durar al menos lo que dura la animación de ese move en el tablero, de modo que el siguiente anuncio no empiece mientras la acción anterior todavía se anima. Esa pausa MUST NOT superar un segundo.

#### Scenario: Ataque letal de la IA
- **WHEN** la IA elimina a una unidad del jugador
- **THEN** el anuncio de su siguiente acción aparece después de que la unidad caída terminó de desvanecerse
