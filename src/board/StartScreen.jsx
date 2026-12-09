// src/board/StartScreen.jsx
// «Pulsa para empezar»: el primer clic o tecla de la demo. Ese gesto deja crear el AudioContext, así que la
// música del título puede sonar desde que aparece el menú. Escucha `click` y no `pointerdown`: si no, el clic
// terminaría sobre la opción del título que aparece debajo del cursor.
import { useEffect } from 'react';
import { Window } from '@bruceblay/materia-ui';
import { TITLE } from '../content/historia';

export const StartScreen = ({ onStart }) => {
  useEffect(() => {
    const start = (event) => {
      if (event.type === 'keydown' && event.repeat) return;
      onStart();
    };
    window.addEventListener('click', start);
    window.addEventListener('keydown', start);
    return () => {
      window.removeEventListener('click', start);
      window.removeEventListener('keydown', start);
    };
  }, [onStart]);

  return (
    <div className="title-screen title-screen--inicio">
      <Window className="title-screen__window">
        <h1 className="title-screen__name">{TITLE.name}</h1>
        <p className="title-screen__subtitle">{TITLE.subtitle}</p>
        <p className="title-screen__prompt">{TITLE.start}</p>
      </Window>
    </div>
  );
};
