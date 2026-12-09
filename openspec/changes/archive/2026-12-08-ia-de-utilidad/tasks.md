# Tasks

## 1. Evaluación de opciones

- [x] 1.1 Crear `src/game/ai.js` (sin imports de React, Pixi ni DOM) con las constantes `BONO_ELIMINAR`, `PESO_RIESGO` y `PESO_AVANCE` y una función que genere, para una unidad, las opciones (casilla actual + `reachableCells`, o solo la actual si `hasMoved`) sobre un estado hipotético sin mutar `G`; verificar con `npm run lint`.
- [x] 1.2 Calcular para cada opción los objetivos con `attackTargets` y el daño con `computeDamage` en el estado hipotético, respetando la artillería pesada; pruebas en `src/game/ai.test.js` con `makeState()`: "Atacar sin moverse", "Unidad que ya se movió" y "Artillería pesada" pasan con `npm test`.

## 2. Función de utilidad y elección

- [x] 2.1 Implementar el riesgo (daño máximo por enemigo desde su casilla o sus casillas alcanzables, calculado una vez por llamada, sin contar al enemigo que la opción elimina) y la utilidad completa con bono por eliminar, avance hacia las casillas objetivo y utilidad infinita para EEUU sobre un objetivo; pruebas "Preferir el golpe más fuerte", "Rematar", "Evitar la exposición", "Sin enemigos al alcance" y "Tomar el Caballero Alto" pasan con `npm test`.
- [x] 2.2 Exportar `chooseAction(G, playerID)` que elige la mejor opción entre todas las unidades sin actuar con desempate estable (ids ordenados, índices crecientes, solo reemplaza si es estrictamente mayor) y devuelve `null` si no quedan unidades; pruebas "Mismo estado, misma acción" (incluye que `G` no cambia, comparando con `structuredClone`) y "Turno completo" con el `Client` de boardgame.io pasan con `npm test`.

## 3. Integración

- [x] 3.1 Prueba "Partida IA contra IA": un `Client` con `ChapultepecGame` donde la IA juega ambos bandos hasta `ctx.gameover`, fallando si algún move devuelve `INVALID_MOVE` (el estado no cambia tras despachar); con `PESO_RIESGO` por bando (México 1, EEUU 0) y pruebas "EEUU asalta aunque quede expuesto" y "México no se expone en vano"; "Evitar la exposición" se prueba con una unidad de México. Pasa con `npm test` en menos de unos segundos.
- [x] 3.2 Actualizar `AGENTS.md` (estructura de `src/game`: `ai.js`) y marcar `[x]` la tarea "IA de utilidad simple" de M3 en `ROADMAP.md`; verificar leyendo el diff.
- [x] 3.3 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [x] 3.4 Archivar el cambio con `openspec-archive-change` (fusiona `ia-enemiga` en `openspec/specs/`) y verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
