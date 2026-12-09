// src/board/TurnToast.jsx
// Aviso breve sobre el tablero al empezar cada turno ("Ronda 3 · Turno de EEUU"). No captura el ratón y
// se va solo: la animación CSS (Board.css) termina en opacidad 0 y la `key` la reinicia en cada turno.
// Con prefers-reduced-motion solo cambia la opacidad.
import { PLAYER_NAMES } from '../game/ChapultepecGame';

// `active` es falso mientras no hay partida (informe inicial) o ya terminó
export const TurnToast = ({ turnKey, round, player, active }) => {
  if (!active) return null;
  return (
    <div key={turnKey} className={`turn-toast turn-toast--p${player}`} role="status" aria-live="polite">
      Ronda {round} · Turno de {PLAYER_NAMES[player]}
    </div>
  );
};
