# menus-y-pantallas Specification

## Purpose

Define las pantallas que rodean a la batalla: la pantalla «Pulsa para empezar», el título con el que abre la demo, los ajustes, los créditos, la pausa durante la partida y las pantallas de victoria y derrota con el resumen de la batalla.

## Requirements

### Requirement: Pulsa para empezar
Al cargar la demo SHALL mostrarse, antes del título, una pantalla con el nombre del juego y la invitación «Pulsa para empezar». Un clic o cualquier tecla MUST abrir la pantalla de título; ese gesto es el que permite crear el audio del navegador. Mientras está abierta MUST NOT sonar nada.

#### Scenario: Abrir la demo
- **WHEN** alguien abre la demo
- **THEN** ve «Pulsa para empezar», sin música, y no el informe de misión

#### Scenario: Empezar
- **WHEN** el jugador hace clic o pulsa una tecla en esa pantalla
- **THEN** se abre la pantalla de título y empieza su música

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

### Requirement: Ajustes y créditos
«Ajustes» SHALL abrir una ventana con los interruptores «Sonido», «Música» y «Tutorial», con el mismo efecto y la misma preferencia guardada que sus equivalentes del encabezado y del informe. «Créditos» SHALL mostrar el proyecto, las tecnologías, que el arte y la música de batalla son originales y generados en código, y la *Marcha de Zacatecas* del título como obra de dominio público. Ambas ventanas MUST cerrarse con «Volver» o Escape y volver a donde se abrieron.

#### Scenario: Apagar la música en ajustes
- **WHEN** el jugador apaga «Música» en Ajustes
- **THEN** el interruptor «Música» del encabezado también aparece apagado

#### Scenario: Música del título en los créditos
- **WHEN** el jugador abre «Créditos»
- **THEN** la *Marcha de Zacatecas* aparece acreditada como dominio público, con su autoría y fecha marcadas por verificar

#### Scenario: Escape en créditos
- **WHEN** los créditos están abiertos desde el título y el jugador pulsa Escape
- **THEN** vuelve a la pantalla de título

### Requirement: Pausa
Durante la batalla, la pausa SHALL abrirse con «Pausa» en el menú de comandos o con Escape cuando no hay unidad seleccionada; con una seleccionada, Escape MUST solo deseleccionarla. Con la pausa abierta, la IA MUST NOT actuar y el tablero MUST NOT aceptar clics. La pausa SHALL ofrecer «Continuar», «Informe de misión», «Contexto histórico», «Ajustes», «Reiniciar batalla» y «Salir al menú». «Continuar» y Escape MUST cerrarla. La pausa MUST NOT abrirse con la partida terminada.

#### Scenario: Escape con una unidad seleccionada
- **WHEN** hay una unidad seleccionada y el jugador pulsa Escape dos veces
- **THEN** la primera deselecciona la unidad y la segunda abre la pausa

#### Scenario: Continuar
- **WHEN** la pausa está abierta en el turno de la IA y el jugador pulsa «Continuar»
- **THEN** la pausa se cierra y la IA sigue jugando su turno

#### Scenario: Ventanas desde la pausa
- **WHEN** el jugador abre el informe de misión desde la pausa y pulsa «Volver»
- **THEN** vuelve a la pausa, con la partida todavía detenida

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

### Requirement: Pantallas de victoria y derrota
Al terminar la partida SHALL abrirse una pantalla de final con un titular desde el punto de vista del jugador humano: «Victoria» si ganó su bando y «Derrota» si perdió; en dos jugadores, «Victoria de» y el bando ganador. Cada resultado MUST tener un estilo propio. La pantalla SHALL mostrar el epílogo y un resumen: rondas jugadas, bajas de cada bando y escalas colocadas. MUST NOT cerrarse con Escape.

#### Scenario: Derrota como México
- **WHEN** el jugador defiende como México y EEUU ocupa el Caballero Alto en la ronda 8
- **THEN** la pantalla dice «Derrota», muestra el epílogo de la caída del Castillo y el resumen indica 8 rondas

#### Scenario: Dos jugadores
- **WHEN** en dos jugadores México resiste hasta el final
- **THEN** la pantalla dice «Victoria de México»

#### Scenario: Bajas
- **WHEN** termina una partida en la que cayeron 2 unidades de México y 5 de EEUU
- **THEN** el resumen muestra 2 bajas de México y 5 de EEUU

### Requirement: Revancha y menú principal
La pantalla de final SHALL ofrecer «Revancha», «Menú principal» y «Contexto histórico». «Revancha» MUST empezar una batalla nueva con el mismo modo y bando sin pasar por el informe; «Menú principal» MUST volver a la pantalla de título.

#### Scenario: Revancha
- **WHEN** el jugador atacó como EEUU y pulsa «Revancha»
- **THEN** empieza una batalla nueva en la ronda 1 con el jugador como EEUU y la IA como México

#### Scenario: Menú principal
- **WHEN** el jugador pulsa «Menú principal» en la pantalla de final
- **THEN** aparece la pantalla de título

### Requirement: Velocidad en ajustes
«Ajustes» SHALL incluir el selector «Velocidad» con las opciones ×1, ×2 y ×4 de `modo-de-juego`, que muestra la velocidad actual y la cambia al elegir otra.

#### Scenario: Cambiar la velocidad desde la pausa
- **WHEN** el jugador abre Ajustes desde la pausa, elige ×4 y vuelve a la partida
- **THEN** el siguiente turno de la IA y las animaciones van a ×4
