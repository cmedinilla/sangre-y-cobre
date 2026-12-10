## ADDED Requirements

### Requirement: Velocidad en ajustes
«Ajustes» SHALL incluir el selector «Velocidad» con las opciones ×1, ×2 y ×4 de `modo-de-juego`, que muestra la velocidad actual y la cambia al elegir otra.

#### Scenario: Cambiar la velocidad desde la pausa
- **WHEN** el jugador abre Ajustes desde la pausa, elige ×4 y vuelve a la partida
- **THEN** el siguiente turno de la IA y las animaciones van a ×4
