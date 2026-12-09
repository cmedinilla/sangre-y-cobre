import { afterEach, describe, expect, it, vi } from 'vitest';
import { MUSICA_KEY, SONIDO_KEY, loadPreference, savePreference } from './preferences';

describe('preferencias de audio', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sin valor guardado están activas, y cada una se recuerda por separado', () => {
    const data = new Map();
    vi.stubGlobal('localStorage', { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) });
    expect(loadPreference(MUSICA_KEY)).toBe(true);
    savePreference(MUSICA_KEY, false);
    expect(loadPreference(MUSICA_KEY)).toBe(false);
    expect(loadPreference(SONIDO_KEY)).toBe(true);
    expect(data.get(MUSICA_KEY)).toBe('off');
  });

  it('sin almacenamiento o si falla, siguen activas y no lanzan', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(loadPreference(SONIDO_KEY)).toBe(true);
    expect(() => savePreference(SONIDO_KEY, false)).not.toThrow();
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } });
    expect(loadPreference(SONIDO_KEY)).toBe(true);
    expect(() => savePreference(SONIDO_KEY, false)).not.toThrow();
  });
});
