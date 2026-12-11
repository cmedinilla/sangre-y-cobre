// src/board/GameClient.jsx
// Cliente de boardgame.io para la demo: hace lo mismo que `Client` de boardgame.io/react (crea el cliente una
// vez, lo arranca, se suscribe y pinta el tablero con G, ctx, moves, events y reset), pero deja leer el estado
// completo y sustituirlo, que es lo que necesita la partida guardada (ver saveStorage.js).
// El panel de depuración lo monta el propio cliente al arrancar cuando `debug` es verdadero.
import { useEffect, useState } from 'react';
import { Client } from 'boardgame.io/client';
import { ChapultepecGame } from '../game/ChapultepecGame';
import { ChapultepecBoard } from './Board';
import { clearSave, loadSave, summarizeSave, syncAction, writeSave } from './saveStorage';

// Resumen para el título: la ronda y el modo (sin el estado, que no hace falta guardar en React)
const summary = (saved) => (saved ? { round: saved.round, mode: saved.mode } : null);

export const GameClient = ({ debug = false }) => {
  const [client] = useState(() => Client({ game: ChapultepecGame, numPlayers: 2, debug }));
  const [state, setState] = useState(() => client.getState());
  const [savedGame, setSavedGame] = useState(() => summary(loadSave()));

  useEffect(() => {
    const unsubscribe = client.subscribe(setState);
    client.start();
    return () => {
      client.stop();
      unsubscribe();
    };
  }, [client]);

  // Guarda el estado actual con el modo. Solo cambia el resumen si cambia la ronda o el modo
  const persistGame = (mode) => {
    const current = client.getState();
    if (!writeSave(current, mode)) return;
    const next = summary(summarizeSave(current, mode));
    setSavedGame(previous => (
      previous?.round === next.round && previous?.mode.ai === next.mode.ai ? previous : next
    ));
  };

  // Sustituye la partida del cliente por la guardada y devuelve su modo; null si ya no sirve
  const resumeGame = () => {
    const saved = loadSave();
    setSavedGame(summary(saved));
    if (!saved) return null;
    client.store.dispatch(syncAction(saved, client.initialState));
    return saved.mode;
  };

  const discardGame = () => {
    clearSave();
    setSavedGame(null);
  };

  return (
    <ChapultepecBoard
      G={state.G}
      ctx={state.ctx}
      moves={client.moves}
      events={client.events}
      reset={client.reset}
      savedGame={savedGame}
      persistGame={persistGame}
      resumeGame={resumeGame}
      discardGame={discardGame}
    />
  );
};
