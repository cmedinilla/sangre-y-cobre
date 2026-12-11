// src/audio/useGameAudio.js
// Une la partida con el audio: efectos de cada acción nueva de G.lastAction (sincronizados con su
// animación), música del bando en turno, avisos de turno y de escala, y tema de victoria o derrota.
// Sin modo y con `menu` suena la música del título; el AudioContext se crea en «Pulsa para empezar».
import { useEffect, useRef } from 'react';
import { soundCuesFor } from './cues';
import { setBusEnabled } from './engine';
import { MENU_THEME, SIDE_THEME } from './melodies';
import { playStinger, setTheme } from './music';
import { playSfx } from './sfx';

const RIVAL = { '0': '1', '1': '0' };

// `speed`: velocidad del juego, para que los efectos caigan con las animaciones. `skipping`: turno de la IA
// saltado; sus acciones no suenan (los avisos de turno y de escala sí)
export const useGameAudio = ({ G, ctx, mode, menu, sfxEnabled, musicEnabled, speed = 1, skipping = false }) => {
  const playing = mode !== null;
  const gameover = ctx.gameover ?? null;
  const ladderCount = Object.keys(G.ladders).length;

  // Lo último que ya sonó (o que ya estaba al montar): el primer estado y el reinicio no suenan.
  // `playing` es si ya había batalla en el render anterior (lo actualiza el último efecto): en el que empieza
  // (nueva o continuada desde una partida guardada) el estado se toma como visto y no suenan acciones, turno
  // ni escalas
  const seen = useRef({ actionId: G.lastAction?.id ?? null, turn: ctx.turn, ladders: ladderCount, gameover, playing });

  useEffect(() => {
    setBusEnabled('sfx', sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    setBusEnabled('music', musicEnabled);
  }, [musicEnabled]);

  // Efectos de la acción nueva. El id solo crece en una partida; si baja o vuelve a null es un reinicio
  useEffect(() => {
    const action = G.lastAction;
    const id = action?.id ?? null;
    const previous = seen.current.actionId;
    seen.current.actionId = id;
    if (!playing || !seen.current.playing || skipping || id === null || (previous !== null && id <= previous)) return;
    for (const cue of soundCuesFor(action, G, speed)) playSfx(cue.sound, cue.at);
  }, [G, playing, skipping, speed]);

  // Aviso de turno (no al empezar la partida: ahí entra la música)
  useEffect(() => {
    const previous = seen.current.turn;
    seen.current.turn = ctx.turn;
    if (playing && seen.current.playing && !gameover && ctx.turn > previous) playSfx('turno');
  }, [ctx.turn, playing, gameover]);

  // Aviso de escala: aparece una entrada nueva en G.ladders
  useEffect(() => {
    const previous = seen.current.ladders;
    seen.current.ladders = ladderCount;
    if (playing && seen.current.playing && ladderCount > previous) playSfx('escala');
  }, [ladderCount, playing]);

  // Música del bando en turno; antes de elegir bando, la del título; se calla al terminar la partida
  const theme = playing ? (gameover ? null : SIDE_THEME[ctx.currentPlayer]) : menu ? MENU_THEME : null;
  useEffect(() => {
    setTheme(theme);
  }, [theme]);

  // Final: victoria si ganó un bando humano (en dos jugadores, siempre), si no derrota
  useEffect(() => {
    const previous = seen.current.gameover;
    seen.current.gameover = gameover;
    if (!playing || !gameover || previous) return;
    const humanWon = mode.ai === null || gameover.winner === RIVAL[mode.ai];
    playStinger(humanWon ? 'victoria' : 'derrota');
  }, [gameover, playing, mode]);

  // Último: a partir del render siguiente, los efectos saben si ya había batalla
  useEffect(() => {
    seen.current.playing = playing;
  }, [playing]);
};
