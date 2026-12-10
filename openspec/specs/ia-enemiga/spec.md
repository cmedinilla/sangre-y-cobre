# ia-enemiga Specification

## Purpose

Define cómo decide la IA las acciones de un bando: qué opciones evalúa, cómo las puntúa (daño hecho menos daño recibido) y qué garantías da (acciones legales, decisiones deterministas y turnos que siempre terminan).

## Requirements

### Requirement: Opciones evaluadas
Para cada unidad del bando que aún no ha actuado, la IA SHALL considerar todas las casillas donde puede terminar su movimiento más su casilla actual, y desde cada una todos los enemigos que podría atacar según las reglas de combate, además de la opción de esperar. Una unidad que ya se movió este turno MUST evaluarse solo desde su casilla actual.

#### Scenario: Atacar sin moverse
- **WHEN** una unidad tiene un enemigo a su alcance sin moverse y ninguna otra casilla ofrece más utilidad
- **THEN** la IA propone atacarlo desde su casilla actual, sin movimiento

#### Scenario: Unidad que ya se movió
- **WHEN** una unidad ya se movió este turno pero no ha actuado
- **THEN** la IA solo le propone atacar desde su casilla actual o esperar

#### Scenario: Artillería pesada
- **WHEN** la artillería tiene un objetivo a su alcance desde su casilla actual
- **THEN** la IA no le propone moverse y atacar en la misma acción

### Requirement: Utilidad de daño hecho menos daño recibido
La utilidad de una opción SHALL ser el daño que hace el ataque (sin superar la vida del objetivo, con un bono si lo elimina) menos el daño que los enemigos podrían hacer a la unidad en esa casilla en su siguiente turno, multiplicado por el peso de riesgo de su bando. La IA MUST elegir la opción de mayor utilidad entre todas las unidades disponibles.

#### Scenario: Preferir el golpe más fuerte
- **WHEN** una unidad puede atacar a dos enemigos y uno recibe más daño
- **THEN** la IA ataca al que recibe más daño, si el riesgo de ambas casillas es igual

#### Scenario: Rematar
- **WHEN** un ataque puede dejar a un enemigo en 0 HP
- **THEN** la IA prefiere eliminarlo antes que hacer el mismo daño a otro enemigo que sobrevive

#### Scenario: Evitar la exposición
- **WHEN** una unidad de México tiene dos casillas que permiten el mismo ataque y en una de ellas más enemigos pueden alcanzarla
- **THEN** la IA elige la casilla menos expuesta

### Requirement: Peso del riesgo por bando
El peso del riesgo SHALL depender del bando: México, que defiende, MUST pesar el daño que podría recibir; EEUU, que asalta, MUST NOT tenerlo en cuenta, de modo que acepta bajas para atacar y avanzar hacia el Castillo.

#### Scenario: EEUU asalta aunque quede expuesto
- **WHEN** una unidad de EEUU puede atacar a un enemigo desde una casilla donde varios defensores la alcanzan
- **THEN** la IA ataca en lugar de esperar en una casilla más segura

#### Scenario: México no se expone en vano
- **WHEN** una unidad de México solo puede hacer poco daño desde una casilla donde varios enemigos la alcanzan
- **THEN** la IA espera en una casilla más segura en lugar de atacar

### Requirement: Avance hacia el objetivo
Cuando ninguna opción hace daño, la IA SHALL preferir las casillas más cercanas a las casillas objetivo del escenario, con un peso menor que cualquier diferencia de daño. La cercanía MUST medirse como el costo de la ruta más barata hasta el objetivo con las reglas de movimiento de la unidad, sin contar a las demás unidades, y no como distancia en línea recta. Si el bando es EEUU y puede ocupar una casilla objetivo, MUST elegir esa opción por encima de cualquier otra.

#### Scenario: Sin enemigos al alcance
- **WHEN** una unidad de EEUU no puede atacar a nadie en este turno
- **THEN** la IA la mueve a la casilla alcanzable más cercana a una casilla objetivo, entre las de igual riesgo

#### Scenario: Rodear un acantilado
- **WHEN** una unidad de EEUU está al pie de un acantilado, el objetivo queda justo encima y la rampa está a un lado
- **THEN** la IA la mueve hacia la rampa, aunque se aleje en línea recta del objetivo

#### Scenario: Tomar el Caballero Alto
- **WHEN** una unidad de EEUU puede terminar su movimiento en una casilla objetivo
- **THEN** la IA la mueve ahí

### Requirement: Acciones legales
Toda acción que propone la IA SHALL ser aceptada por los moves del juego (`moveUnit`, `attack`, `wait`) en el estado para el que se calculó. La IA MUST NOT cambiar el estado que recibe.

#### Scenario: Partida IA contra IA
- **WHEN** la IA juega ambos bandos en el mapa de Chapultepec hasta el final
- **THEN** ninguna acción propuesta es rechazada como inválida y la partida termina con un ganador

### Requirement: Decisión determinista
Para un mismo estado y un mismo bando, la IA SHALL proponer siempre la misma acción. Los empates MUST resolverse con un orden estable, sin azar.

#### Scenario: Mismo estado, misma acción
- **WHEN** se pide la acción de la IA dos veces sobre el mismo estado
- **THEN** ambas respuestas son idénticas

### Requirement: Fin del turno de la IA
La IA SHALL proponer una acción mientras al bando en turno le queden unidades sin actuar, y MUST indicar que no tiene acción cuando todas ya actuaron.

#### Scenario: Turno completo
- **WHEN** se aplican una tras otra las acciones que propone la IA
- **THEN** todas las unidades del bando terminan con `hasActed` en `true` y el turno pasa al rival
