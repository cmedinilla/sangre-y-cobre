// src/board/TitleScreen.jsx
// Pantalla de título: cubre la página con el tablero difuminado detrás (ver .game--titulo en Board.css).
// Con una partida guardada (`savedGame`: { round, mode }) ofrece primero «Continuar» con su ronda y modo.
// Sin onClose: Escape no hace nada aquí.
import { Command, CommandItem, Window } from '@bruceblay/materia-ui';
import { TITLE } from '../content/historia';
import { PLAYER_NAMES } from '../game/ChapultepecGame';
import { savedGameDetail } from './saveStorage';

export const TitleScreen = ({ savedGame = null, onSelect }) => (
  <div className="title-screen">
    <Window className="title-screen__window">
      <h1 className="title-screen__name">{TITLE.name}</h1>
      <p className="title-screen__subtitle">{TITLE.subtitle}</p>
      <Command aria-label="Menú principal" value={null} onValueChange={onSelect}>
        {Object.entries(TITLE.options)
          .filter(([value]) => value !== 'continuar' || savedGame)
          .map(([value, label]) => (
            <CommandItem key={value} value={value}>
              {label}
              {value === 'continuar' && (
                <span className="title-screen__detail">{savedGameDetail(savedGame, PLAYER_NAMES)}</span>
              )}
            </CommandItem>
          ))}
      </Command>
    </Window>
  </div>
);
