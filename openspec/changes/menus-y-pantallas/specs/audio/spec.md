## ADDED Requirements

### Requirement: Música del título
Con la música activa, en la pantalla de título y en las ventanas que se abren antes de elegir bando SHALL sonar en bucle un arreglo sintetizado de la *Marcha de Zacatecas* (dominio público): introducción de trompetas y primera sección, con metales, cuerdas, bajo y tambor. Al empezar la batalla MUST hacer un fundido cruzado al tema del bando en turno, y al salir al menú MUST volver a sonar.

#### Scenario: Del título a la batalla
- **WHEN** el jugador elige bando en el informe
- **THEN** la marcha del título se desvanece mientras entra el tema del bando en turno

#### Scenario: Salir al menú
- **WHEN** el jugador confirma «Salir al menú»
- **THEN** vuelve a sonar la marcha del título

## MODIFIED Requirements

### Requirement: Música por bando
Con la música activa y la partida empezada, SHALL sonar en bucle el tema del bando en turno: con sonido orquestal de RPG táctico: una marcha de metales, cuerdas, tambor militar y timbales para EEUU, y un vals de guitarra punteada, violín y cuerdas para México. Al cambiar de bando MUST hacerse un fundido cruzado, no un corte. Antes de elegir bando suena la música del título, nunca un tema de bando.

#### Scenario: Cambio de turno
- **WHEN** termina el turno de EEUU y empieza el de México
- **THEN** la marcha se desvanece mientras entra el vals

#### Scenario: Antes de elegir bando
- **WHEN** el informe de misión está abierto antes de la primera batalla
- **THEN** suena la marcha del título y no el tema de ningún bando


### Requirement: Efectos de combate
Con los efectos activos, cada acción nueva de `G.lastAction` SHALL sonar sincronizada con su animación: pasos al moverse, y al atacar un disparo de mosquete (alcance mayor que 1), un cañonazo (artillería) o un golpe cuerpo a cuerpo (alcance 1), seguido del impacto en el objetivo y, si lo elimina, de su caída. El primer estado de la partida y el reinicio MUST NOT sonar.

#### Scenario: Cañonazo
- **WHEN** la artillería ataca a una unidad
- **THEN** suena un cañonazo al salir el fogonazo y un impacto cuando el objetivo destella

#### Scenario: Unidad eliminada
- **WHEN** un ataque elimina al objetivo
- **THEN** tras el impacto suena la caída

#### Scenario: Reinicio
- **WHEN** el jugador pulsa «Revancha» o «Reiniciar batalla»
- **THEN** no suena ningún efecto por las unidades que vuelven a su sitio
