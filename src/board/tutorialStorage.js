// src/board/tutorialStorage.js
// Preferencia del tutorial entre visitas. Sin valor guardado cuenta como activo; si el almacenamiento
// no existe o falla (modo privado, bloqueado), el tutorial funciona igual sin recordar la elección.
export const TUTORIAL_KEY = 'sangre-y-bronce:tutorial';

const storage = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

export const loadTutorialEnabled = () => {
  try {
    return storage()?.getItem(TUTORIAL_KEY) !== 'off';
  } catch {
    return true;
  }
};

export const saveTutorialEnabled = (enabled) => {
  try {
    storage()?.setItem(TUTORIAL_KEY, enabled ? 'on' : 'off');
  } catch {
    // Sin almacenamiento: la preferencia dura solo esta visita
  }
};
