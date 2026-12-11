## MODIFIED Requirements

### Requirement: Pantalla de título
Tras «Pulsa para empezar» SHALL mostrarse una pantalla de título con el nombre del juego sobre el tablero difuminado y las opciones «Nueva partida», «Contexto histórico», «Ajustes» y «Créditos». Si hay una partida guardada válida (ver `guardado-de-partida`), SHALL aparecer además, en primer lugar, «Continuar» con la ronda y el modo de esa partida. Mientras está abierta, el tablero MUST NOT aceptar clics y la IA MUST NOT actuar.

#### Scenario: Volver al título
- **WHEN** el jugador sale al menú desde la pausa
- **THEN** ve la pantalla de título, no «Pulsa para empezar»

#### Scenario: Nueva partida
- **WHEN** el jugador elige «Nueva partida»
- **THEN** se abre el informe de misión con la elección de modo

#### Scenario: Contexto desde el título
- **WHEN** el jugador elige «Contexto histórico» y luego «Volver»
- **THEN** vuelve a la pantalla de título

#### Scenario: Continuar en el título
- **WHEN** hay guardada una partida de la ronda 5 en la que el jugador defiende como México
- **THEN** la primera opción del título es «Continuar», que indica la ronda 5 y que el jugador es México

#### Scenario: Sin partida guardada
- **WHEN** no hay partida guardada
- **THEN** el título muestra solo «Nueva partida», «Contexto histórico», «Ajustes» y «Créditos»

### Requirement: Reiniciar y salir con confirmación
«Reiniciar batalla» y «Salir al menú» MUST pedir confirmación antes de actuar; cancelar MUST volver a la pausa sin cambios. «Reiniciar batalla» SHALL empezar la batalla desde el principio con el mismo modo y bando, sin pasar por el informe. «Salir al menú» SHALL volver a la pantalla de título dejando la partida guardada para continuarla; su confirmación MUST decirlo.

#### Scenario: Cancelar la salida
- **WHEN** el jugador elige «Salir al menú» y luego cancela
- **THEN** la pausa sigue abierta y la partida no cambia

#### Scenario: Reiniciar batalla
- **WHEN** el jugador juega como México, elige «Reiniciar batalla» y confirma
- **THEN** la batalla empieza otra vez en la ronda 1 con el jugador como México contra la IA

#### Scenario: Salir al menú
- **WHEN** el jugador elige «Salir al menú» y confirma
- **THEN** aparece la pantalla de título, la música de batalla se detiene y el título ofrece «Continuar»

#### Scenario: Salir y continuar
- **WHEN** el jugador sale al menú en la ronda 7 y elige «Continuar»
- **THEN** la batalla sigue en la ronda 7 con el mismo modo
