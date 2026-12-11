# guardado-de-partida Specification

## Purpose

Define cómo se guarda en el navegador la batalla en curso para retomarla después: cuándo se guarda, cómo se continúa desde el título, cuándo se borra y qué pasa si el guardado no sirve o no hay almacenamiento.

## Requirements

### Requirement: Guardado automático
Mientras hay una batalla en marcha (modo elegido y partida sin terminar), el juego SHALL guardar en el almacenamiento local del navegador el estado completo de la partida y el modo de juego después de cada acción válida y de cada cambio de turno, sin que el jugador lo pida. Hay una sola partida guardada: cada guardado MUST sustituir al anterior. El guardado MUST NOT incluir la selección de unidad, la casilla bajo el cursor, el anuncio pendiente de la IA ni el progreso del tutorial.

#### Scenario: Recargar a mitad de la batalla
- **WHEN** el jugador, como México contra la IA, mueve una unidad en la ronda 4 y recarga la página
- **THEN** tras «Pulsa para empezar» la pantalla de título ofrece «Continuar»

#### Scenario: Guardado durante el turno de la IA
- **WHEN** la IA ha jugado dos acciones de su turno y el jugador cierra la pestaña
- **THEN** al continuar, esas dos acciones ya están hechas y la IA sigue con el resto de su turno

#### Scenario: Antes de elegir modo
- **WHEN** el jugador abre la demo por primera vez y llega al título sin empezar ninguna batalla
- **THEN** no hay partida guardada ni opción «Continuar»

### Requirement: Continuar la partida guardada
Con una partida guardada válida, «Continuar» SHALL restaurar la batalla exactamente como estaba: ronda, bando en turno, unidades (posición, vida, si ya movieron o actuaron), escalas, registro de combate y modo de juego. MUST NOT pasar por el informe de misión. Si en la partida restaurada le toca a la IA, la IA MUST seguir jugando.

#### Scenario: Mismo turno y mismo modo
- **WHEN** el jugador guardó como EEUU en la ronda 6 con dos unidades ya actuadas y elige «Continuar»
- **THEN** la batalla sigue en la ronda 6, turno de EEUU, con esas dos unidades ya actuadas, el jugador como EEUU y la IA como México

#### Scenario: Registro conservado
- **WHEN** el jugador continúa una partida en la que cayó una unidad de México
- **THEN** el registro de combate muestra esa caída

#### Scenario: Dos jugadores
- **WHEN** se guardó una partida de dos jugadores y el jugador elige «Continuar»
- **THEN** la batalla sigue en dos jugadores, sin IA

### Requirement: Restaurar sin animar ni sonar
Al continuar, el tablero SHALL mostrar las figuras directamente en sus casillas. La última acción de la partida guardada MUST NOT animarse ni hacer sonar sus efectos, y MUST NOT sonar el aviso de turno ni el de escala por el salto de estado. La música SHALL ser la del bando en turno.

#### Scenario: Última acción fue un ataque
- **WHEN** la última acción guardada fue un cañonazo que eliminó a una unidad y el jugador elige «Continuar»
- **THEN** no hay fogonazo, número flotante ni sonido de disparo, y la unidad eliminada no aparece

### Requirement: Borrar al terminar
Cuando la batalla termina (victoria o derrota) la partida guardada SHALL borrarse, de modo que la pantalla de título ya no ofrezca «Continuar». Empezar una batalla con «Nueva partida» y elegir modo, «Reiniciar batalla» o «Revancha» SHALL sustituir la partida guardada por la nueva. Volver del informe al título sin elegir modo MUST conservar la partida guardada.

#### Scenario: Victoria
- **WHEN** EEUU ocupa el Caballero Alto y aparece la pantalla de final
- **THEN** al volver al menú principal el título no ofrece «Continuar»

#### Scenario: Arrepentirse de una nueva partida
- **WHEN** hay una partida guardada, el jugador elige «Nueva partida» y en el informe pulsa «Volver al menú»
- **THEN** el título sigue ofreciendo «Continuar» con la partida de antes

#### Scenario: Nueva partida sustituye
- **WHEN** hay una partida guardada en la ronda 9 y el jugador empieza una nueva partida como México
- **THEN** la partida guardada pasa a ser la nueva, en la ronda 1

### Requirement: Guardado inválido o sin almacenamiento
Un guardado ilegible, de otra versión del formato, de otro mapa o de una partida ya terminada MUST ignorarse y borrarse, sin mensaje de error y sin ofrecer «Continuar». Si el almacenamiento del navegador no existe o falla (modo privado, bloqueado, lleno), el juego SHALL funcionar igual, sin guardar y sin ofrecer «Continuar».

#### Scenario: Formato antiguo
- **WHEN** el almacenamiento tiene una partida guardada con una versión del formato anterior
- **THEN** el título no ofrece «Continuar» y ese guardado desaparece

#### Scenario: Almacenamiento bloqueado
- **WHEN** el navegador no deja usar el almacenamiento local
- **THEN** la batalla se juega con normalidad y el título nunca ofrece «Continuar»
