// src/ui/SoundRoot.jsx
// SoundProvider de Materia UI controlado, para que «Sonido» (efectos de menú y de combate) se recuerde
// entre visitas. Materia no guarda la preferencia por sí misma.
import { useState } from 'react';
import { SoundProvider } from '@bruceblay/materia-ui';
import { SONIDO_KEY, loadPreference, savePreference } from '../audio/preferences';

export const SoundRoot = ({ children }) => {
  const [enabled, setEnabled] = useState(() => loadPreference(SONIDO_KEY));
  const handleChange = (value) => {
    setEnabled(value);
    savePreference(SONIDO_KEY, value);
  };
  return <SoundProvider enabled={enabled} onEnabledChange={handleChange}>{children}</SoundProvider>;
};
