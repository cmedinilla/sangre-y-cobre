## ADDED Requirements

### Requirement: Desglose del daño
Las reglas SHALL poder dar los términos del daño de un ataque: ataque del atacante, daño base, ventaja de altura (+1, 0 o −1), defensa del objetivo y cobertura de su casilla. El total MUST ser la suma de los términos con un mínimo de 1, y MUST coincidir siempre con el daño que aplica el ataque.

#### Scenario: Mínimo de 1
- **WHEN** la defensa y la cobertura superan al ataque más la base
- **THEN** el desglose muestra los términos y un total de 1

#### Scenario: Coincide con el ataque
- **WHEN** se calcula el desglose de cualquier ataque válido y luego se ataca
- **THEN** el objetivo pierde exactamente el total del desglose (o su vida, si es menor)
