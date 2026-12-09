import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAudio, resetAudioForTests, setBusEnabled, startAudio } from './engine';
import { playSfx } from './sfx';
import { playStinger, setTheme } from './music';

describe('audio sin Web Audio', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    resetAudioForTests();
  });

  it('queda mudo y nada lanza', () => {
    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', undefined);
    expect(startAudio()).toBeNull();
    expect(getAudio()).toBeNull();
    expect(() => {
      playSfx('canon');
      playSfx('desconocido', 100);
      setTheme('eeuu');
      setTheme(null);
      playStinger('victoria');
      setBusEnabled('music', false);
      setBusEnabled('sfx', true);
    }).not.toThrow();
  });

  it('si crear el contexto falla, también queda mudo', () => {
    vi.stubGlobal('AudioContext', class { constructor() { throw new Error('bloqueado'); } });
    expect(startAudio()).toBeNull();
    expect(() => playSfx('mosquete')).not.toThrow();
  });
});
