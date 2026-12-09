# arte-de-unidades Specification

## Purpose

Define el pixel art de las unidades (figuras del mapa y retratos), su paleta y cómo se distingue cada bando. La dirección completa está en `docs/ART_DIRECTION.md`; el código en `src/art/`.

## Requirements

### Requirement: Figura y retrato por tipo de unidad
Cada tipo de unidad de `src/game/units.js` SHALL tener una figura de 16 × 24 px y un retrato de 32 × 32 px en `UNIT_ART`. Las figuras MUST dibujarse a escala ×2 y los retratos a ×3, siempre con escalas enteras y sin suavizado.

#### Scenario: Tipo de unidad nuevo
- **WHEN** se agrega un tipo de unidad a `units.js` sin entrada en `UNIT_ART`
- **THEN** las pruebas fallan

### Requirement: Paleta única
Todo color de arte SHALL salir de `src/art/palette.js`. Los sprites MUST definirse como capas de texto cuyos caracteres son roles (abrigo, vivos, piel...) y cada tipo de unidad asigna un color de la paleta a cada rol.

#### Scenario: Color fuera de la paleta
- **WHEN** un sprite usa un rol sin color asignado
- **THEN** componer el sprite lanza un error

### Requirement: Bando legible
Como ambos ejércitos visten de azul, cada figura SHALL mostrar su bando con un aro en la base y una barra de vida del color del bando (verde `#3fae6a` México, naranja `#e07a2f` EEUU), y la barra MUST volverse roja con 25 % de vida o menos. El retrato SHALL usar un fondo del color del bando.

#### Scenario: Unidades mezcladas
- **WHEN** unidades de ambos bandos están juntas en el tablero
- **THEN** el color del aro identifica a cada una

### Requirement: Lámina de referencia al día
`docs/art/unidades.png` SHALL corresponder pixel a pixel a los sprites actuales y se MUST regenerar con `node scripts/render-sprites.mjs` tras cambiar sprites o paleta.

#### Scenario: Lámina desactualizada
- **WHEN** cambia un sprite y no se regenera la lámina
- **THEN** `node scripts/render-sprites.mjs --check` falla en CI
