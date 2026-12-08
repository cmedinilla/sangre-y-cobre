// src/App.jsx
import { Client } from 'boardgame.io/react';
import { ChapultepecGame } from './game/ChapultepecGame';
import { ChapultepecBoard } from './board/Board';

const App = Client({
  game: ChapultepecGame,
  board: ChapultepecBoard,
  numPlayers: 2, // Jugador 0 (México) vs Jugador 1 (EEUU)
  debug: import.meta.env.DEV, // El panel de depuración solo aparece en desarrollo
});

export default App;
