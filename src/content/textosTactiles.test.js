import { describe, expect, it } from 'vitest';
import { TUTORIAL_TIPS } from './tutorial';
import { BRIEFING, ROTATE_NOTICE } from './historia';

// Con el dedo no hay clic, cursor ni teclado (spec juego-en-movil, «Textos según la entrada»)
const MOUSE_WORDS = /clic|cursor|\bEsc\b|Espacio|derecho/i;
const touchText = tip => tip.textTouch ?? tip.text;

describe('textos táctiles', () => {
  it('ningún consejo, en su versión táctil, habla de ratón o teclado', () => {
    for (const tip of TUTORIAL_TIPS) expect(touchText(tip), tip.id).not.toMatch(MOUSE_WORDS);
  });

  it('la ayuda táctil del informe no habla de ratón o teclado, y tampoco el aviso para girar', () => {
    for (const line of BRIEFING.controlsTouch) expect(line).not.toMatch(MOUSE_WORDS);
    expect(`${ROTATE_NOTICE.title} ${ROTATE_NOTICE.text}`).not.toMatch(MOUSE_WORDS);
  });

  it('los consejos siguen siendo los mismos, en el mismo orden y con los mismos eventos', () => {
    expect(TUTORIAL_TIPS.map(tip => [tip.id, tip.completesOn])).toEqual([
      ['seleccionar', 'seleccionar'],
      ['mover', 'mover'],
      ['actuar', 'actuar'],
      ['finTurno', 'finTurno'],
      ['escalas', null],
      ['pronostico', 'pronosticoTrasMover'],
      ['objetivoEeuu', null],
      ['cobertura', null],
      ['artilleria', 'seleccionarArtilleria'],
      ['objetivoMexico', null],
    ]);
  });
});
