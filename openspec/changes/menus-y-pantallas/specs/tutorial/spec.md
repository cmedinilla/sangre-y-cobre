## MODIFIED Requirements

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
