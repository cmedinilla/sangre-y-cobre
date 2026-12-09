# tutorial Specification

## Purpose

Define el tutorial integrado de las primeras rondas: qué consejos ve cada bando, en qué orden, cómo se completan y cómo el jugador lo activa, lo cierra y lo recupera.

## Requirements

### Requirement: Consejos contextuales
Con el tutorial activo, durante las rondas 1 a 3 y solo en el turno de un bando humano, el panel SHALL mostrar un único consejo: el primero pendiente de ese bando. El tutorial MUST NOT impedir ninguna jugada. Fuera de esas rondas, en el turno de la IA y con la partida terminada, no se muestra.

#### Scenario: Primer consejo
- **WHEN** empieza la partida con el tutorial activo y es el turno del jugador
- **THEN** el panel muestra el consejo de seleccionar una unidad

#### Scenario: Turno de la IA
- **WHEN** el jugador defiende como México y la IA juega el turno de EEUU
- **THEN** no se muestra ningún consejo

#### Scenario: Después de la ronda 3
- **WHEN** empieza la ronda 4 con consejos pendientes
- **THEN** no se muestra ningún consejo

### Requirement: Avance de los consejos
Los consejos de acción SHALL completarse cuando el jugador hace lo que piden: seleccionar una unidad propia, moverla, atacar o esperar, terminar el turno o seleccionar una artillería. Los consejos informativos MUST completarse con «Entendido»; el del pronóstico tras moverse es informativo y también se completa si el jugador ve ese pronóstico. Un consejo completado MUST NOT volver a mostrarse en la partida, aunque el jugador haya hecho la acción antes de verlo.

#### Scenario: Mover completa el consejo
- **WHEN** el consejo pide mover una unidad y el jugador la mueve
- **THEN** el panel pasa al siguiente consejo

#### Scenario: Acción adelantada
- **WHEN** el jugador ataca antes de que aparezca el consejo de atacar
- **THEN** ese consejo se salta al llegar su turno

#### Scenario: Consejo informativo
- **WHEN** se muestra un consejo informativo y el jugador pulsa «Entendido»
- **THEN** el panel pasa al siguiente consejo

#### Scenario: Pronóstico sin enemigos cerca
- **WHEN** EEUU ve el consejo del pronóstico tras moverse y ningún enemigo está a su alcance
- **THEN** el consejo muestra «Entendido» y al pulsarlo pasa al del objetivo

### Requirement: Consejos por bando
Ambos bandos SHALL recibir primero los consejos básicos (seleccionar, mover, atacar o esperar, terminar el turno). Después, EEUU MUST recibir los de escalas, pronóstico tras moverse y su objetivo, y México los de cobertura y altura, artillería y su objetivo. Cada bando MUST llevar su propio progreso, también en dos jugadores.

#### Scenario: Dos jugadores
- **WHEN** en dos jugadores EEUU completó los consejos básicos y empieza el turno de México
- **THEN** México ve el consejo de seleccionar una unidad

#### Scenario: Escalas
- **WHEN** EEUU completó los consejos básicos
- **THEN** el siguiente consejo explica que la unidad de asalto sube al muro y deja una escala

### Requirement: Activar y cerrar el tutorial
El informe inicial y la ventana de Ajustes SHALL ofrecer una opción «Tutorial», activada por defecto si el jugador no la ha desactivado antes. La ventana del consejo MUST tener «Cerrar tutorial», que lo desactiva al instante. La preferencia MUST recordarse entre visitas; «Revancha», «Reiniciar batalla» y empezar una partida nueva desde el título MUST reiniciar el progreso de los consejos. Si no se puede guardar la preferencia, el tutorial funciona igual sin recordarla.

#### Scenario: Primera visita
- **WHEN** alguien abre la demo por primera vez
- **THEN** la opción «Tutorial» del informe está activada

#### Scenario: Cerrar y volver
- **WHEN** el jugador pulsa «Cerrar tutorial» y vuelve a abrir la demo
- **THEN** la opción «Tutorial» del informe aparece desactivada y no se muestran consejos

#### Scenario: Jugar de nuevo
- **WHEN** el jugador termina una partida con el tutorial activo y pulsa «Revancha»
- **THEN** la nueva partida empieza otra vez por el consejo de seleccionar una unidad
