# Design

## Context

- Hoy solo suenan los clics de menú de Materia UI (`SoundProvider` en `src/main.jsx`, MP3 incrustados en la librería). `Board.jsx` muestra el interruptor «Sonido» con `useSound()`. `SoundProvider` acepta `enabled` controlado y `onEnabledChange`, pero no guarda la preferencia.
- Las animaciones de combate las dispara `IsoRenderer` cuando cambia `G.lastAction.id` (no en el primer estado ni al reiniciar). Sus tiempos son constantes puras de `src/render/animations.js` (`PASO_RUTA`, `GOLPE`, `REACCION`, `MUERTE`), que `Board.jsx` ya usa para pausar a la IA.
- `G.lastAction` es `{ type: 'move', path }`, `{ type: 'attack', unitId, targetId, damage, killed }` o `{ type: 'wait' }`. La escala colocada no está en `lastAction`, pero se ve en `G.ladders` (y en el registro, entrada `kind: 'escala'`).
- No hay archivos de audio ni dependencias de audio. Vitest corre sin `AudioContext`.

## Goals / Non-Goals

**Goals:**
- Audio sintetizado, ligero, sincronizado con las animaciones sin acoplarse al renderizador.
- Separar lo puro (qué suena y cuándo; las melodías) de lo que toca Web Audio, para probar lo primero.

**Non-Goals:**
- Un motor de audio general ni una librería (Tone.js, Howler). Lo necesario cabe en unos cientos de líneas sobre Web Audio.
- Volumen por canal, paneo, samples.

## Decisions

### 1. Estructura de `src/audio/`

```
src/audio/
  cues.js        puro: soundCuesFor(action, unitsBefore) -> [{ sound, at }]   (probado)
  melodies.js    puro: temas en texto + parseMelody(text) -> notas           (probado)
  engine.js      AudioContext perezoso, buses de efectos y música, suspend/resume
  sfx.js         recetas sintetizadas: mosquete, cañón, golpe, impacto, caída, paso, avisos
  music.js       secuenciador: programa notas por adelantado, fundido cruzado entre temas
  useGameAudio.js  hook de React que une G, ctx y preferencias con el motor
  preferences.js   localStorage de «Sonido» y «Música» (como tutorialStorage)
```

*Alternativa:* disparar los sonidos desde `IsoRenderer`, que ya sabe cuándo empieza cada animación. Mezclaría audio y dibujo y rompería "el renderizador solo dibuja" (spec `render-isometrico`). En su lugar el hook calcula los instantes con las mismas constantes de `animations.js`.

### 2. Sincronización con las animaciones

`soundCuesFor` es pura y devuelve instantes relativos al inicio de la acción, con las constantes de `animations.js`:

- `move`: un paso por casilla de la ruta, en `i * PASO_RUTA`.
- `attack`: disparo en 0 (el fogonazo sale ahí) o golpe cuerpo a cuerpo en `CONTACTO = GOLPE / 2` (el punto más lejano de la embestida); impacto en `GOLPE`; caída en `GOLPE + REACCION` si `killed`.
- Tipo de disparo: artillería (`heavy`) → cañón; alcance mayor que 1 → mosquete; si no → golpe cuerpo a cuerpo. El atacante sigue en `G.units` tras el ataque; si el atacante no existe (no pasa hoy) se usa mosquete.

`useGameAudio` guarda el último `lastAction.id` visto, como el renderizador: el primer estado y el reinicio (el id vuelve a `null` o baja) no suenan. Con `prefers-reduced-motion` los sonidos siguen, porque no son movimiento.

### 3. Síntesis

Todo con nodos de Web Audio creados por sonido y desconectados al terminar:
- **Mosquete**: ráfaga de ruido blanco con filtro paso bajo que cae rápido, más un clic agudo.
- **Cañón**: ruido grave filtrado y un oscilador seno que baja de ~80 a ~30 Hz con cola larga.
- **Golpe**: ruido corto con filtro paso banda (metal y madera).
- **Impacto, caída, paso**: ruido y envolventes cortas; la caída, dos golpes sordos.
- **Avisos**: redoble corto de tambor (turno), dos notas de pífano (escala).

Un búfer de ruido se genera una vez y se reutiliza. Las recetas reciben `(ctx, destino, cuando)`; se escuchan y ajustan en el navegador (no hay prueba automática del timbre).

### 4. Música

Las melodías son texto, como los sprites: una nota por token (`C5/8 D5/8 E5/4 R/4 …`) más un tempo y un instrumento. `parseMelody` es pura y probada (alturas, duraciones, silencios, bucle de compases completos).

El sonido busca el de un RPG táctico orquestal, no el chiptune: nada de ondas cuadradas. Cada instrumento son dos osciladores en sierra desafinados unos cents (efecto de sección), con filtro paso bajo y envolventes lentas; el bus de música pasa por una reverberación de sala (convolución con un impulso de ruido que decae, generado en código).

- **EEUU**: marcha en re menor a ~100 bpm. Melodía en metales (el filtro se abre al atacar la nota), colchón de cuerdas a tres voces, contrabajos, tambor militar (ruido) y timbales (seno grave con golpe de maza).
- **México**: vals en la menor a ~84 bpm. Guitarra punteada (Karplus-Strong: ruido en un retardo con realimentación filtrada) en arpegios, melodía de violín con vibrato, cuerdas y contrabajos.
- **Victoria y derrota**: fanfarria de metales y timbales en re mayor; lamento de violín y cuerdas en la menor.
- Una voz se llama como su instrumento, con un número si hay varias (`cuerdas1`, `cuerdas2`…).

Las melodías son originales. El secuenciador programa notas ~200 ms por delante con `ctx.currentTime` (el método estándar de "lookahead"), así un render lento de React no las retrasa. Cambiar de tema es un fundido cruzado de ~1,5 s en las ganancias de dos buses.

*Alternativa:* `<audio>` con un bucle pregrabado. Descartada porque requiere archivos.

### 5. Arranque, preferencias y pestaña oculta

- El `AudioContext` se crea en el primer gesto que lo necesita: elegir bando en el informe (`startBattle`). Antes, nada suena. Si `AudioContext` no existe o falla, `engine` queda en modo mudo y todas las llamadas son no-ops.
- `preferences.js` guarda `sangre-y-bronce:sonido` y `sangre-y-bronce:musica` (`'on'`/`'off'`, sin valor = `'on'`). En `main.jsx`, `SoundProvider` pasa a ser controlado con `enabled` y `onEnabledChange` para que «Sonido» se recuerde. «Sonido» silencia el bus de efectos; «Música», el de música (con fundido).
- `visibilitychange`: oculta → `ctx.suspend()`; visible → `ctx.resume()`.

### 6. Avisos de turno, escala y final

El hook los deriva del estado, comparando con el render anterior:
- Turno: cambia `ctx.turn` (no al empezar la partida, donde la música ya marca el inicio).
- Escala: crece el número de entradas de `G.ladders`.
- Final: aparece `ctx.gameover`; se detiene la música y suena victoria si `gameover.winner` es un bando humano (en dos jugadores, siempre), o derrota.

## Risks / Trade-offs

- [La síntesis suena barata] → Se busca un sonido orquestal sencillo, con reverberación para dar cuerpo; se ajusta a oído en el navegador; la interfaz de `sfx.js` permite cambiar a samples más adelante sin tocar el resto.
- [Sonido sin animación correspondiente, o desfasado] → Los instantes salen de las mismas constantes que las animaciones, y hay prueba de que `soundCuesFor` las usa.
- [Muchos ataques seguidos de la IA saturan la mezcla] → La IA espera a que acabe cada animación; además el bus de efectos tiene un compresor.
- [Navegadores que bloquean el audio] → Se crea en un clic del usuario; si aun así queda `suspended`, se reintenta `resume()` en el siguiente clic.
