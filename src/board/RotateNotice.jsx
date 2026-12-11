// src/board/RotateNotice.jsx
// Aviso a pantalla completa con el teléfono en vertical (spec juego-en-movil). Board.jsx lo cuenta como pausa:
// la IA espera y el tablero no acepta toques hasta que se gira el teléfono.
import { Window } from '@bruceblay/materia-ui';
import { ROTATE_NOTICE } from '../content/historia';

export const RotateNotice = () => (
  <div className="rotate-notice" role="alertdialog" aria-modal="true" aria-labelledby="rotate-notice-title">
    <Window className="rotate-notice__window">
      <div className="rotate-notice__icon" aria-hidden="true" />
      <h2 id="rotate-notice-title" className="rotate-notice__title">{ROTATE_NOTICE.title}</h2>
      <p className="rotate-notice__text">{ROTATE_NOTICE.text}</p>
    </Window>
  </div>
);
