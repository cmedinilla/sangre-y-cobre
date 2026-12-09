// src/audio/sfx.js
// Efectos sintetizados con Web Audio. Cada receta recibe (audio, destino, cuándo) y crea nodos que se
// desconectan solos al terminar. playSfx no hace nada sin audio o con los efectos apagados.
import { getAudio, isBusEnabled } from './engine';

const noiseSource = (audio, when, duration, offset = Math.random()) => {
  const source = audio.ctx.createBufferSource();
  source.buffer = audio.noise;
  source.start(when, offset, duration);
  return source;
};

// Envolvente: sube en `attack` s hasta `peak` y cae exponencialmente durante `decay` s
const envelope = (ctx, when, peak, attack, decay) => {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + attack + decay);
  return gain;
};

const filter = (ctx, type, frequency, q = 1) => {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
};

const chain = (...nodes) => {
  for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
  return nodes[0];
};

// Ruido filtrado con envolvente: la base de casi todos los efectos
const burst = (audio, out, when, { type = 'lowpass', frequency, q = 1, peak, attack = 0.002, decay, sweepTo }) => {
  const { ctx } = audio;
  const f = filter(ctx, type, frequency, q);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, when + attack + decay);
  chain(noiseSource(audio, when, attack + decay + 0.05), f, envelope(ctx, when, peak, attack, decay), out);
};

// Tono con barrido de frecuencia (para el golpe grave del cañón y los avisos)
const tone = (audio, out, when, { wave = 'sine', from, to = from, peak, attack = 0.005, decay }) => {
  const { ctx } = audio;
  const osc = ctx.createOscillator();
  osc.type = wave;
  osc.frequency.setValueAtTime(from, when);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, when + attack + decay);
  chain(osc, envelope(ctx, when, peak, attack, decay), out);
  osc.start(when);
  osc.stop(when + attack + decay + 0.05);
};

export const RECIPES = {
  // Chasquido del pedernal y estampido seco
  mosquete: (a, out, t) => {
    burst(a, out, t, { type: 'highpass', frequency: 3000, peak: 0.5, decay: 0.03 });
    burst(a, out, t + 0.01, { frequency: 2500, sweepTo: 300, peak: 1, decay: 0.35 });
  },
  // Estampido grave con cola larga
  canon: (a, out, t) => {
    tone(a, out, t, { from: 90, to: 28, peak: 0.45, decay: 0.9 });
    burst(a, out, t, { frequency: 900, sweepTo: 120, peak: 0.5, decay: 1.4 });
    burst(a, out, t, { type: 'highpass', frequency: 1800, peak: 0.25, decay: 0.08 });
  },
  // Choque de bayoneta y culata: ruido metálico corto
  golpe: (a, out, t) => {
    burst(a, out, t, { type: 'bandpass', frequency: 2400, q: 6, peak: 1.6, decay: 0.12 });
    burst(a, out, t, { type: 'bandpass', frequency: 500, q: 2, peak: 1, decay: 0.08 });
  },
  impacto: (a, out, t) => {
    burst(a, out, t, { type: 'bandpass', frequency: 700, q: 1.5, peak: 1.8, decay: 0.12 });
  },
  // Dos golpes sordos: la unidad que cae
  caida: (a, out, t) => {
    burst(a, out, t, { frequency: 400, peak: 1.6, decay: 0.15 });
    burst(a, out, t + 0.12, { frequency: 250, peak: 1.3, decay: 0.25 });
  },
  paso: (a, out, t) => {
    burst(a, out, t, { type: 'bandpass', frequency: 300 + Math.random() * 120, q: 1.2, peak: 0.9, decay: 0.06 });
  },
  // Redoble corto de tambor al empezar un turno
  turno: (a, out, t) => {
    for (let i = 0; i < 6; i++) {
      burst(a, out, t + i * 0.055, { type: 'bandpass', frequency: 1800, q: 1, peak: 0.3 + i * 0.06, decay: 0.07 });
    }
  },
  // Dos notas de pífano: escala colocada
  escala: (a, out, t) => {
    tone(a, out, t, { wave: 'triangle', from: 784, peak: 0.25, attack: 0.01, decay: 0.15 });
    tone(a, out, t + 0.14, { wave: 'triangle', from: 1175, peak: 0.25, attack: 0.01, decay: 0.3 });
  },
};

// Programa un efecto `delayMs` después de ahora
export const playSfx = (name, delayMs = 0) => {
  const audio = getAudio();
  const recipe = RECIPES[name];
  if (!audio || !recipe || !isBusEnabled('sfx')) return;
  try {
    recipe(audio, audio.sfx, audio.ctx.currentTime + Math.max(0, delayMs) / 1000);
  } catch {
    // Un nodo que el navegador no soporta no debe romper la partida
  }
};
