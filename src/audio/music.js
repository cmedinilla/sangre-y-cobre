// src/audio/music.js
// Secuenciador de los temas de melodies.js: programa las notas con ~0,2 s de antelación sobre el
// reloj del audio (así un render lento no las retrasa) y cambia de tema con un fundido cruzado.
// Instrumentos de sonido orquestal: metales y cuerdas (sierras filtradas), violín con vibrato, bajo,
// timbales, tambor militar (ruido) y guitarra punteada (Karplus-Strong, búferes cacheados por nota).
// La reverberación del bus de música está en engine.js.
import { getAudio } from './engine';
import { THEMES, midiToFrequency, parseMelody } from './melodies';

const LOOKAHEAD = 0.2; // s
const TICK_MS = 50;
const CROSSFADE = 1.5; // s

const parsed = new Map();
const voicesOf = (name) => {
  if (!parsed.has(name)) {
    parsed.set(name, Object.entries(THEMES[name].voices).map(([voice, text]) => ({
      instrument: voice.replace(/\d+$/, ''), // cuerdas1 → cuerdas
      notes: parseMelody(text),
    })));
  }
  return parsed.get(name);
};

// --- Instrumentos -----------------------------------------------------------

const pluckCache = new Map();
// Karplus-Strong: ruido en una línea de retardo que se promedia y se apaga, calculado una vez por nota
const pluckBuffer = (ctx, frequency, seconds = 1.6) => {
  const key = Math.round(frequency * 10);
  if (pluckCache.has(key)) return pluckCache.get(key);
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.floor(rate * seconds), rate);
  const data = buffer.getChannelData(0);
  const period = Math.max(2, Math.round(rate / frequency));
  const line = Float32Array.from({ length: period }, () => Math.random() * 2 - 1);
  for (let i = 0; i < data.length; i++) {
    const j = i % period;
    const next = line[(j + 1) % period];
    data[i] = line[j];
    line[j] = 0.996 * 0.5 * (line[j] + next);
  }
  pluckCache.set(key, buffer);
  return buffer;
};

// Envolvente de nota sostenida: entra en `attack`, se mantiene y se apaga en `release` tras la nota
const sustained = (ctx, when, seconds, level, attack, release) => {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(level, when + attack);
  gain.gain.setValueAtTime(level, when + Math.max(attack, seconds - 0.02));
  gain.gain.linearRampToValueAtTime(0.0001, when + seconds + release);
  return gain;
};

const lowpass = (ctx, frequency, q = 0.7) => {
  const node = ctx.createBiquadFilter();
  node.type = 'lowpass';
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
};

// Osciladores en sierra desafinados unos cents entre sí: el "coro" que hace sonar a sección
const saws = (ctx, frequency, detunes, when, stopAt) => detunes.map(cents => {
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.value = frequency;
  osc.detune.value = cents;
  osc.start(when);
  osc.stop(stopAt);
  return osc;
});

// Vibrato que entra poco a poco (más natural que uno constante)
const vibrato = (ctx, oscillators, when, stopAt, rate, cents) => {
  const lfo = ctx.createOscillator();
  lfo.frequency.value = rate;
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(0, when);
  depth.gain.linearRampToValueAtTime(cents, when + 0.35);
  lfo.connect(depth);
  for (const osc of oscillators) depth.connect(osc.detune);
  lfo.start(when);
  lfo.stop(stopAt);
};

const INSTRUMENTS = {
  // Colchón de cuerdas: entrada lenta y cola larga
  cuerdas: (audio, out, when, note, seconds) => {
    const { ctx } = audio;
    const release = 0.5;
    const stopAt = when + seconds + release + 0.05;
    const filter = lowpass(ctx, 1500);
    const gain = sustained(ctx, when, seconds, 0.045, 0.3, release);
    for (const osc of saws(ctx, midiToFrequency(note.midi), [-7, 6], when, stopAt)) osc.connect(filter);
    filter.connect(gain).connect(out);
  },
  // Metales: el filtro se abre al atacar la nota ("brillo" del soplido)
  metal: (audio, out, when, note, seconds) => {
    const { ctx } = audio;
    const release = 0.12;
    const stopAt = when + seconds + release + 0.05;
    const filter = lowpass(ctx, 500, 1.2);
    filter.frequency.setValueAtTime(500, when);
    filter.frequency.linearRampToValueAtTime(2800, when + 0.06);
    filter.frequency.linearRampToValueAtTime(1700, when + 0.3);
    const gain = sustained(ctx, when, seconds * 0.92, 0.11, 0.035, release);
    const oscillators = saws(ctx, midiToFrequency(note.midi), [-4, 4], when, stopAt);
    for (const osc of oscillators) osc.connect(filter);
    if (seconds > 0.4) vibrato(ctx, oscillators, when + 0.2, stopAt, 5, 8);
    filter.connect(gain).connect(out);
  },
  // Violín solista: arco suave y vibrato
  violin: (audio, out, when, note, seconds) => {
    const { ctx } = audio;
    const release = 0.3;
    const stopAt = when + seconds + release + 0.05;
    const filter = lowpass(ctx, 2400, 1);
    const gain = sustained(ctx, when, seconds, 0.09, 0.1, release);
    const oscillators = saws(ctx, midiToFrequency(note.midi), [-3, 3], when, stopAt);
    for (const osc of oscillators) osc.connect(filter);
    vibrato(ctx, oscillators, when, stopAt, 5.5, 14);
    filter.connect(gain).connect(out);
  },
  // Contrabajos: sierra muy filtrada
  bajo: (audio, out, when, note, seconds) => {
    const { ctx } = audio;
    const release = 0.2;
    const stopAt = when + seconds + release + 0.05;
    const filter = lowpass(ctx, 380);
    const gain = sustained(ctx, when, seconds * 0.95, 0.2, 0.04, release);
    for (const osc of saws(ctx, midiToFrequency(note.midi), [0, 5], when, stopAt)) osc.connect(filter);
    filter.connect(gain).connect(out);
  },
  // Timbal: seno grave que cae un poco de tono, más el golpe de la maza
  timbal: (audio, out, when, note) => {
    const { ctx } = audio;
    const frequency = midiToFrequency(note.midi);
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(frequency * 1.04, when);
    osc.frequency.exponentialRampToValueAtTime(frequency, when + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.4, when + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.1);
    osc.connect(gain).connect(out);
    osc.start(when);
    osc.stop(when + 1.15);
    const thump = ctx.createBufferSource();
    thump.buffer = audio.noise;
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.25, when);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    thump.connect(lowpass(ctx, 600)).connect(thumpGain).connect(out);
    thump.start(when, Math.random(), 0.08);
  },
  // Tambor militar: ruido con el bordón (banda alta) y algo de cuerpo
  tambor: (audio, out, when) => {
    const { ctx } = audio;
    const source = ctx.createBufferSource();
    source.buffer = audio.noise;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 2200;
    band.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.13, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);
    source.connect(band).connect(gain).connect(out);
    source.start(when, Math.random(), 0.12);
  },
  guitarra: (audio, out, when, note, seconds) => {
    const { ctx } = audio;
    const source = ctx.createBufferSource();
    source.buffer = pluckBuffer(ctx, midiToFrequency(note.midi));
    const gain = ctx.createGain();
    gain.gain.value = 0.3;
    source.connect(lowpass(ctx, 3000)).connect(gain).connect(out);
    source.start(when);
    source.stop(when + Math.max(seconds, 1.2));
  },
};

// --- Reproducción ------------------------------------------------------------

// Un tema sonando: su propio bus (para el fundido) y la posición de cada voz
const createPlayer = (audio, name, destination, loop) => {
  const { tempo } = THEMES[name];
  const beat = 60 / tempo;
  const bus = audio.ctx.createGain();
  bus.connect(destination);
  const start = audio.ctx.currentTime + 0.05;
  const voices = voicesOf(name).map(voice => ({ ...voice, index: 0, time: start }));
  let finished = false;

  const schedule = () => {
    const horizon = audio.ctx.currentTime + LOOKAHEAD;
    let active = false;
    for (const voice of voices) {
      while (voice.time < horizon) {
        if (voice.index >= voice.notes.length) {
          if (!loop) break;
          voice.index = 0;
        }
        const note = voice.notes[voice.index++];
        const seconds = note.beats * beat;
        if (note.kind !== 'rest') INSTRUMENTS[voice.instrument]?.(audio, bus, voice.time, note, seconds);
        voice.time += seconds;
      }
      if (loop || voice.index < voice.notes.length) active = true;
    }
    if (!active) finished = true;
  };

  return {
    bus,
    schedule,
    get finished() { return finished; },
    fade: (to, seconds) => {
      const now = audio.ctx.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(bus.gain.value, now);
      bus.gain.linearRampToValueAtTime(to, now + seconds);
    },
    stop: () => bus.disconnect(),
  };
};

let current = null; // { name, player }
const fading = new Set();
let timer = null;

const tick = () => {
  current?.player.schedule();
  for (const player of fading) player.schedule();
};

const ensureTimer = () => {
  if (!timer) timer = setInterval(tick, TICK_MS);
};

const fadeOut = (player) => {
  player.fade(0, CROSSFADE);
  fading.add(player);
  setTimeout(() => {
    fading.delete(player);
    player.stop();
  }, CROSSFADE * 1000 + 100);
};

// Tema de fondo en bucle (por nombre de THEMES), o null para callar con un fundido
export const setTheme = (name) => {
  const audio = getAudio();
  if (!audio || current?.name === name) return;
  if (current) fadeOut(current.player);
  current = null;
  if (!name) return;
  const player = createPlayer(audio, name, audio.music, true);
  player.bus.gain.value = 0;
  player.fade(1, CROSSFADE);
  current = { name, player };
  ensureTimer();
  tick();
};

// Tema corto que suena una vez por el bus de efectos (victoria y derrota)
export const playStinger = (name) => {
  const audio = getAudio();
  if (!audio || !THEMES[name]) return;
  const player = createPlayer(audio, name, audio.sfx, false);
  const run = setInterval(() => {
    player.schedule();
    if (player.finished) {
      clearInterval(run);
      setTimeout(() => player.stop(), 3000);
    }
  }, TICK_MS);
  player.schedule();
};
