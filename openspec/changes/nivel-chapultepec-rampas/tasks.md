# Tasks

## 1. Regla del acantilado

- [x] 1.1 En `src/game/rules.js`, `stepCost` devuelve `Infinity` cuando el paso cambia de altura y no es entre dos casillas `rampa` ni entra o sale de un `muro` (design, decisión 1). Actualizar el comentario de `CLIMB_COST`/`MAX_CLIMB`. Verificar con `npm test` que las pruebas de escalas de `ChapultepecGame.test.js` siguen en verde.
- [x] 1.2 Actualizar en `src/game/rules.test.js` las pruebas de movimiento que suben por planicie: «cobra extra por subir y por bosque», la ruta que rodea el peñasco y las demás que fallen tras 1.1. Que suban por rampa sin perder lo que probaban. Añadir pruebas con `makeState()` para los escenarios del spec «Acantilado», «Bajar por un acantilado» y «Subir a un muro». Verificar con `npm test`.

## 2. Trazado de Chapultepec

- [x] 2.1 En `src/game/maps/chapultepec.js`, aplicar las filas 4–11 de la tabla del design (rampa principal de 2 casillas en la fila 6, rampa este en x = 9 de las filas 5–11, bosque en (4,4), (7,4) y (7,5)) y mover la artillería a (4,1) y (7,1). Actualizar el comentario de la leyenda: las franjas solo se cruzan por rampas. Verificar con `npm test`.
- [x] 2.2 Añadir `src/game/maps/chapultepec.test.js` con los escenarios del spec `mapa-chapultepec`:
  - franjas y altura de cada fila;
  - ascenso por la rampa principal hasta (5,3), y en cada desnivel dos columnas de rampa a ambos lados;
  - ruta por la rampa este hasta la franja 3;
  - Castillo cerrado sin escalas;
  - bosque junto a la puerta;
  - la artillería alcanza alguna casilla de la ladera sin moverse (con `coverage` de `simulation.js`);
  - objetivos y 12 rondas.

  Las rutas se comprueban con las reglas de movimiento (Dijkstra sin límite de movimiento, o rutas paso a paso) y sin unidades de México. Verificar con `npm test`.

## 3. IA por ruta

- [x] 3.1 En `src/game/ai.js`, sustituir la distancia Manhattan de `advanceScore` por el costo de ruta hasta el objetivo (Dijkstra hacia atrás con el `stepCost` de la unidad, sin contar unidades, calculado una vez por unidad en `unitOptions`; las casillas sin ruta puntúan con un valor alto fijo). Revisar que el comentario de `PESO_AVANCE` siga siendo cierto. Verificar con `npm test`.
- [x] 3.2 Añadir en `src/game/ai.test.js` el escenario «Rodear un acantilado»: un mapa pequeño con el objetivo encima de un acantilado y una rampa a un lado, donde la IA se mueve hacia la rampa. Comprobar que «sin enemigos al alcance avanza hacia la casilla objetivo» y la partida IA contra IA del spec siguen en verde. Verificar con `npm test`.

## 4. Calibración y contenido

- [x] 4.1 Ejecutar `npm run sim` y comprobar estas metas:
  - IA contra IA: gana EEUU por ocupar el Castillo entre las rondas 9 y 12;
  - México pasivo: EEUU gana en la ronda 9 o antes;
  - EEUU pasivo: gana México;
  - ninguna pieza de artillería tiene 0 casillas de ladera.

  Si una meta falla, ajustar el trazado (bosque y rampas) antes de tocar `units.js`, y anotar en el design qué se cambió. Guardar `npm run sim -- --json` antes y después para el resumen.
- [x] 4.2 Añadir a los controles de `BRIEFING` en `src/content/historia.js` una línea: solo se cambia de franja por las rampas, o por los muros con escalas. Revisar si algún consejo de `src/content/tutorial.js` lo contradice. Verificar en `npm run dev` que el informe lo muestra.
- [ ] 4.3 Jugar en `npm run dev` una partida como EEUU y otra como México contra la IA. Comprobar que:
  - los resaltados nunca ofrecen subir por un acantilado;
  - la rampa este se puede recorrer;
  - la artillería dispara a la ladera;
  - el panel de depuración no muestra moves rechazados.

  Anotar en `design/levels/castillo-de-chapultepec.md` la ronda final y las impresiones.

## 5. Cierre

- [x] 5.1 Actualizar la documentación:
  - `design/levels/castillo-de-chapultepec.md`: datos medidos y estado de las mejoras de prioridad alta;
  - `AGENTS.md`: regla del acantilado en la descripción de `rules.js` y del mapa;
  - `ROADMAP.md`: añadir y marcar en M2 la tarea «Rampas y acantilados en Chapultepec».

  Verificar leyendo el diff.
- [x] 5.2 Verificación final: `npm run lint`, `npm test`, `npm run build` y `npm run spec:validate` pasan; reportar cualquier fallo tal cual.
- [ ] 5.3 Archivar el cambio con `openspec-archive-change`, que crea la capacidad `mapa-chapultepec` y actualiza `movimiento` e `ia-enemiga` en `openspec/specs/`. Verificar que `npm run spec:closed` pasa: CI rechaza PRs con cambios de OpenSpec abiertos.
