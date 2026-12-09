// src/audio/engine.js
// Contexto de Web Audio perezoso y compartido, con dos buses: efectos (con compresor) y música.
// Se crea en un gesto del usuario (elegir bando). Sin Web Audio, o si falla, todo queda mudo y
// las funciones son no-ops: el juego sigue igual.

const AudioContextClass = () => globalThis.AudioContext ?? globalThis.webkitAudioContext ?? null;

let audio = null; // { ctx, sfx, music, noise }
const enabled = { sfx: true, music: true };
let listening = false;

const BUS_LEVEL = { sfx: 0.9, music: 0.35 };

// Respuesta al impulso de una sala: ruido estéreo que decae (~2,4 s). Le da el aire orquestal a la música
const makeImpulse = (ctx, seconds = 2.4) => {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  return buffer;
};

const makeNoise = (ctx) => {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
};

const resume = () => {
  if (audio?.ctx.state === 'suspended' && document.visibilityState !== 'hidden') audio.ctx.resume().catch(() => {});
};

const listen = () => {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  // Pestaña oculta: se pausa todo; al volver, sigue. Un clic reintenta si el navegador lo dejó suspendido
  document.addEventListener('visibilitychange', () => {
    if (!audio) return;
    if (document.visibilityState === 'hidden') audio.ctx.suspend().catch(() => {});
    else resume();
  });
  document.addEventListener('pointerdown', resume);
};

// Crea (o reanuda) el contexto. Devuelve el audio o null si no hay Web Audio
export const startAudio = () => {
  if (audio) {
    resume();
    return audio;
  }
  const Ctx = AudioContextClass();
  if (!Ctx) return null;
  try {
    const ctx = new Ctx();
    const compressor = ctx.createDynamicsCompressor();
    compressor.connect(ctx.destination);
    const sfx = ctx.createGain();
    sfx.gain.value = enabled.sfx ? BUS_LEVEL.sfx : 0;
    sfx.connect(compressor);
    const music = ctx.createGain();
    music.gain.value = enabled.music ? BUS_LEVEL.music : 0;
    music.connect(compressor);
    // Reverberación solo en la música: los efectos quedan secos y claros
    const reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.45;
    music.connect(reverb).connect(wet).connect(compressor);
    audio = { ctx, sfx, music, noise: makeNoise(ctx) };
    listen();
    resume();
  } catch {
    audio = null;
  }
  return audio;
};

export const getAudio = () => audio;

// Enciende o apaga un bus ('sfx' | 'music') con un fundido corto
export const setBusEnabled = (bus, on, fadeSeconds = 0.4) => {
  enabled[bus] = on;
  if (!audio) return;
  const gain = audio[bus].gain;
  const now = audio.ctx.currentTime;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(gain.value, now);
  gain.linearRampToValueAtTime(on ? BUS_LEVEL[bus] : 0, now + fadeSeconds);
};

export const isBusEnabled = (bus) => enabled[bus];

// Solo para pruebas: olvida el contexto
export const resetAudioForTests = () => {
  audio = null;
};
