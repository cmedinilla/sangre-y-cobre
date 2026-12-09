// src/board/TitleScreen.jsx
// Pantalla de título: cubre la página con el tablero difuminado detrás (ver .game--titulo en Board.css).
// Sin onClose: Escape no hace nada aquí.
import { Command, CommandItem, Window } from '@bruceblay/materia-ui';
import { TITLE } from '../content/historia';

export const TitleScreen = ({ onSelect }) => (
  <div className="title-screen">
    <Window className="title-screen__window">
      <h1 className="title-screen__name">{TITLE.name}</h1>
      <p className="title-screen__subtitle">{TITLE.subtitle}</p>
      <Command aria-label="Menú principal" value={null} onValueChange={onSelect}>
        {Object.entries(TITLE.options).map(([value, label]) => (
          <CommandItem key={value} value={value}>{label}</CommandItem>
        ))}
      </Command>
    </Window>
  </div>
);
