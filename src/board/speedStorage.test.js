import { afterEach, describe, expect, it, vi } from 'vitest';
import { VELOCIDAD_KEY, loadSpeed, saveSpeed } from './speedStorage';

const fakeStorage = (data = new Map()) => ({ getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) });

describe('preferencia de velocidad', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sin valor guardado es ×1, y se recuerda la elegida', () => {
    const data = new Map();
    vi.stubGlobal('localStorage', fakeStorage(data));
    expect(loadSpeed()).toBe(1);
    saveSpeed(2);
    expect(data.get(VELOCIDAD_KEY)).toBe('2');
    expect(loadSpeed()).toBe(2);
    saveSpeed(4);
    expect(loadSpeed()).toBe(4);
  });

  it('un valor desconocido cuenta como ×1 y no se guarda', () => {
    const data = new Map([[VELOCIDAD_KEY, '3']]);
    vi.stubGlobal('localStorage', fakeStorage(data));
    expect(loadSpeed()).toBe(1);
    saveSpeed(8);
    expect(data.get(VELOCIDAD_KEY)).toBe('3');
  });

  it('sin almacenamiento o si lanza, es ×1 y no falla', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(loadSpeed()).toBe(1);
    expect(() => saveSpeed(2)).not.toThrow();

    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('bloqueado'); }, setItem: () => { throw new Error('bloqueado'); } });
    expect(loadSpeed()).toBe(1);
    expect(() => saveSpeed(2)).not.toThrow();
  });
});
