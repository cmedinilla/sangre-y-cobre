# ADR 0001: Tiradas de dados en el combate (estilo D&D)

- **Estado:** Pendiente. Explorado; sin decisión ni propuesta de OpenSpec todavía.
- **Fecha:** 2026-12-09
- **Tarea del ROADMAP:** M1, "Tiradas de dados (estilo D&D)".

## Contexto

Hoy el combate es determinista. Todo ataque acierta y el daño sale de una sola función pura, `damageBreakdown` (`src/game/rules.js`):

```
total = max(1, ataque + 2 + altura - defensa - cobertura)
```

donde `altura` es +1, 0 o −1 y `cobertura` es 1 en el bosque y el castillo.

Esa función alimenta tres cosas:

```
  damageBreakdown(G, a, t)
        |
        +--> Forecast.jsx            pronóstico exacto ("-4 HP"), con desglose
        +--> ai.js                   la IA planea con el daño exacto
        +--> ChapultepecGame.attack  resta exactamente ese daño
```

El spec `combate` lo fija en los requisitos "Daño determinista" (con el escenario "Pronóstico exacto") y "Desglose del daño". En el cambio `interfaz-de-juego` (diciembre de 2026) se decidió expresamente mantener el combate determinista. Este ADR propone revertir esa decisión.

**Motivación.** Añadir azar al juego: que un ataque pueda fallar y que el daño varíe, al estilo de una tirada de D&D, para que cada partida sea distinta y haya tensión en cada ataque.

## Propuesta en estudio

### Resolución del ataque

| Pieza de D&D | Cómo se aplicaría al juego |
| --- | --- |
| Tirada de ataque: d20 + bono contra la CA | Bono = `attack` de la unidad (hoy de 3 a 6). CA = 10 + `defense` + cobertura de la casilla. |
| Ventaja o desventaja | Atacar desde más alto o más bajo: se tiran 2d20 y se toma el mejor o el peor, en lugar del ±1 actual. Alternativa: mantener ±1 a la tirada. |
| Dados de daño | Cada tipo de unidad en `units.js` tendría sus dados (ejemplos sin calibrar: artillería 2d6, infantería 1d6+1). |
| 20 natural | Crítico: se tiran el doble de dados de daño. |
| 1 natural | Falla siempre. |

El mínimo de 1 de daño desaparece: un fallo hace 0.

Ejemplos con estas reglas:
- Infantería US (bono 4) contra un cadete en el castillo (CA 10 + 4 + 1 = 15): necesita 11 o más, un 50 %.
- Tirador (bono 5) contra infantería en el llano (CA 12): necesita 7 o más, un 70 %.

### Arquitectura

```
            +-------------------------------+
            |  attackProfile(G, a, t)       |   pura, sin azar
            |  - número a superar (CA)      |
            |  - ventaja / desventaja       |
            |  - dados de daño              |
            |  - % de acierto, rango, media |
            +---------------+---------------+
                            |
       +--------------------+--------------------+
       v                    v                    v
  Forecast.jsx            ai.js           move attack (con `random`)
 "65% / 2-7 HP"     daño esperado =       d20 --> ¿acierta? --> dados
 "18% de eliminar"  %acierto x media      --> lastAction { roll, hit, crit, damage }
                                                    |
                                                    v
                                     renderer: "¡Falla!" o número (doble si es crítico)
```

- **Reglas.** `computeDamage` se divide en una parte pura, `attackProfile` (probabilidades y dados), y una resolución que recibe las tiradas como argumento. Así las pruebas con `makeState()` siguen siendo deterministas: se les pasan tiradas fijas.
- **Azar.** El move `attack` usa el `random` de boardgame.io (`random.D20()`, `random.D6()`…). Es un generador con semilla guardado en el estado: las partidas se pueden reproducir, el panel de depuración sigue funcionando y sirve para un futuro modo en línea. Nunca `Math.random()`.
- **IA.** Decide con el daño esperado (probabilidad de acierto × daño medio) y la probabilidad de eliminar. Para un mismo estado sigue eligiendo lo mismo (es pura); lo que cambia es el resultado de cada ataque.
- **Pronóstico.** Muestra probabilidad de acierto, rango de daño, media y probabilidad de eliminar ("65 % · 2–7 HP · 18 % de eliminar"). El desglose pasa a explicar la CA y el bono.
- **Presentación.** `lastAction` de un ataque añade `roll`, `hit` y `crit`. El renderer anima el fallo (texto «¡Falla!» en lugar del número) y el crítico. El registro de combate dice «falla» o «crítico».

## Riesgo principal: el balance

Hoy ningún ataque falla. Si los dados dan el mismo daño medio que ahora pero se falla un 30–40 % de las veces, el daño efectivo por turno baja en esa proporción. La batalla se alarga y EEUU probablemente ya no llegue al Caballero Alto antes del final de la ronda 12.

Propuesta para calibrar sin adivinar: un script que simule cientos de partidas IA contra IA con semillas distintas y mida el porcentaje de victorias de cada bando y la ronda en que termina la partida, antes y después del cambio.

## Decisiones pendientes

1. **Ritmo y balance (bloquea el resto).** ¿La batalla debe durar y equilibrarse más o menos como hoy, solo que con azar, o se acepta que cambie el ritmo?
   - Recomendado: calibrar los dados para que el daño esperado por turno se parezca al actual y comprobarlo con la simulación. La demo seguiría durando unos 10–15 minutos.
   - Alternativa: rediseñar los números con libertad. Es más trabajo de balance y puede obligar a tocar `maxRounds` o los HP.
2. **La altura:** ¿ventaja y desventaja (2d20), o ±1 a la tirada?
3. **La cobertura:** ¿suma a la CA (más difícil acertar) o resta al daño (como hoy)?
4. **Críticos y pifias:** ¿se incluyen el 20 y el 1 naturales?
5. **Dados por tipo de unidad:** valores concretos, que salen de la calibración.
6. **¿Se ve la tirada?** Mostrar el d20 al atacar (animación o número en el registro) o solo el resultado.

## Consecuencias si se adopta

**A favor**
- Tensión en cada ataque y partidas distintas.
- El pronóstico gana información útil (probabilidad de eliminar).
- Con el `random` de boardgame.io, las partidas siguen siendo reproducibles.

**En contra**
- Se pierde la planificación exacta que permite el combate actual.
- Hay que rehacer el balance y comprobarlo.
- El cambio toca reglas, IA, interfaz, renderer, registro y pruebas.

**Specs afectados (OpenSpec)**
- `combate`: "Daño determinista" (con "Pronóstico exacto"), "Desglose del daño" y "Resolución del ataque".
- `interaccion-del-tablero`: "Panel de unidad y pronóstico" (el escenario "Pronóstico letal" pasa a ser una probabilidad) y "Pronóstico tras moverse".
- `ia-enemiga`: la evaluación de ataques.
- `render-isometrico`: "Daño y número flotante" (fallo y crítico).

**Código afectado**
- `src/game/rules.js`, `units.js`, `ChapultepecGame.js`, `ai.js` y sus pruebas.
- `src/board/Forecast.jsx`, `unitInfo.js`, `Board.jsx`, `CombatLog.jsx`.
- `src/render/PixiCanvas.js`.
- `src/content/historia.js` (controles del informe) y `src/content/tutorial.js` (consejos que mencionan el daño).

## Siguiente paso

Responder la decisión 1. Con eso se puede abrir el cambio de OpenSpec (`/openspec-propose`), que incluiría la simulación de balance como primera tarea.
