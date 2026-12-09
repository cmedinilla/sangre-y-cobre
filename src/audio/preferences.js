// src/audio/preferences.js
// Interruptores de audio recordados entre visitas. Sin valor guardado cuentan como activos; si el
// almacenamiento no existe o falla, funcionan igual sin recordar la elección.
export const SONIDO_KEY = 'sangre-y-bronce:sonido';
export const MUSICA_KEY = 'sangre-y-bronce:musica';

export const loadPreference = (key) => {
  try {
    return globalThis.localStorage?.getItem(key) !== 'off';
  } catch {
    return true;
  }
};

export const savePreference = (key, enabled) => {
  try {
    globalThis.localStorage?.setItem(key, enabled ? 'on' : 'off');
  } catch {
    // Sin almacenamiento: la preferencia dura solo esta visita
  }
};
