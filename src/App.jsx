// src/App.jsx
// Jugador 0 (México) contra jugador 1 (EEUU). El panel de depuración de boardgame.io solo aparece en desarrollo
import { GameClient } from './board/GameClient';

const App = () => <GameClient debug={import.meta.env.DEV} />;

export default App;
