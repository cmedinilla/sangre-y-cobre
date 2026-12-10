# audio Specification

## Purpose

Define el audio de la partida: los efectos de combate sincronizados con las animaciones, la música de cada bando, los avisos de turno y de final, los controles para activarlos y cómo se comporta el juego cuando el audio no está disponible.

## Requirements

### Requirement: Efectos de combate
Con los efectos activos, cada acción nueva de `G.lastAction` SHALL sonar sincronizada con su animación a la velocidad elegida: pasos al moverse, y al atacar un disparo de mosquete (alcance mayor que 1), un cañonazo (artillería) o un golpe cuerpo a cuerpo (alcance 1), seguido del impacto en el objetivo y, si lo elimina, de su caída. El primer estado de la partida, el reinicio y las acciones saltadas del turno de la IA MUST NOT sonar.

#### Scenario: Cañonazo
- **WHEN** la artillería ataca a una unidad
- **THEN** suena un cañonazo al salir el fogonazo y un impacto cuando el objetivo destella

#### Scenario: Unidad eliminada
- **WHEN** un ataque elimina al objetivo
- **THEN** tras el impacto suena la caída

#### Scenario: Reinicio
- **WHEN** el jugador pulsa «Revancha» o «Reiniciar batalla»
- **THEN** no suena ningún efecto por las unidades que vuelven a su sitio

#### Scenario: Pasos a doble velocidad
- **WHEN** la velocidad es ×2 y una unidad recorre 3 casillas
- **THEN** los tres pasos suenan a la mitad del intervalo que a ×1, cada uno al llegar a su casilla

#### Scenario: Turno saltado
- **WHEN** el jugador salta el turno de la IA
- **THEN** no suena ningún efecto por las acciones saltadas

### Requirement: Música por bando
Con la música activa y la partida empezada, SHALL sonar en bucle el tema del bando en turno: con sonido orquestal de RPG táctico: una marcha de metales, cuerdas, tambor militar y timbales para EEUU, y un vals de guitarra punteada, violín y cuerdas para México. Al cambiar de bando MUST hacerse un fundido cruzado, no un corte. Antes de elegir bando suena la música del título, nunca un tema de bando.

#### Scenario: Cambio de turno
- **WHEN** termina el turno de EEUU y empieza el de México
- **THEN** la marcha se desvanece mientras entra el vals

#### Scenario: Antes de elegir bando
- **WHEN** el informe de misión está abierto antes de la primera batalla
- **THEN** suena la marcha del título y no el tema de ningún bando

### Requirement: Avisos
Con los efectos activos, SHALL sonar un aviso corto al empezar cada turno y al colocar una escala. Al terminar la partida la música de fondo MUST detenerse y sonar un tema breve de victoria si ganó el bando del jugador humano, o de derrota si perdió; en dos jugadores suena el de victoria.

#### Scenario: Derrota
- **WHEN** el jugador defiende como México y EEUU ocupa el Caballero Alto
- **THEN** la música se detiene y suena el tema de derrota

#### Scenario: Escala
- **WHEN** la unidad de asalto coloca una escala en el muro
- **THEN** suena el aviso de escala

### Requirement: Controles de audio
El encabezado SHALL tener dos interruptores: «Sonido» para los efectos (incluidos los de los menús) y «Música». Ambos MUST aplicarse al instante y recordarse entre visitas; si no se puede guardar la preferencia, funcionan igual sin recordarla.

#### Scenario: Apagar la música
- **WHEN** el jugador apaga «Música» durante la partida
- **THEN** la música se desvanece y los efectos siguen sonando

#### Scenario: Volver a la demo
- **WHEN** el jugador apagó «Música» y vuelve a abrir la demo
- **THEN** el interruptor «Música» aparece apagado

### Requirement: Audio no disponible
Si el navegador no ofrece Web Audio o bloquea el audio, el juego SHALL funcionar igual, sin errores y sin sonido. Con la pestaña oculta el audio MUST pausarse y reanudarse al volver.

#### Scenario: Sin Web Audio
- **WHEN** el navegador no tiene `AudioContext`
- **THEN** la partida se juega sin sonido y sin errores en la consola

#### Scenario: Pestaña oculta
- **WHEN** el jugador cambia de pestaña con la música sonando
- **THEN** la música se pausa y sigue al volver a la pestaña

### Requirement: Música del título
Con la música activa, en la pantalla de título y en las ventanas que se abren antes de elegir bando SHALL sonar en bucle un arreglo sintetizado de la *Marcha de Zacatecas* (dominio público): introducción de trompetas y primera sección, con metales, cuerdas, bajo y tambor. Al empezar la batalla MUST hacer un fundido cruzado al tema del bando en turno, y al salir al menú MUST volver a sonar.

#### Scenario: Del título a la batalla
- **WHEN** el jugador elige bando en el informe
- **THEN** la marcha del título se desvanece mientras entra el tema del bando en turno

#### Scenario: Salir al menú
- **WHEN** el jugador confirma «Salir al menú»
- **THEN** vuelve a sonar la marcha del título
