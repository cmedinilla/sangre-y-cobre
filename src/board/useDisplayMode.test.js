import { describe, expect, it } from 'vitest';
import { DISPLAY_QUERIES, readDisplayMode, watchDisplayMode } from './useDisplayMode';

// matchMedia falso: `active` dice qué consultas se cumplen; `set` cambia una y avisa a quien escucha
const fakeMatchMedia = (active = new Set()) => {
  const listeners = new Map();
  const matchMedia = (query) => ({
    get matches() { return active.has(query); },
    addEventListener: (_event, fn) => listeners.set(query, [...(listeners.get(query) ?? []), fn]),
    removeEventListener: (_event, fn) => listeners.set(query, (listeners.get(query) ?? []).filter(f => f !== fn)),
  });
  const set = (query, on) => {
    if (on) active.add(query); else active.delete(query);
    (listeners.get(query) ?? []).forEach(fn => fn());
  };
  return { matchMedia, set, listeners };
};

describe('readDisplayMode', () => {
  it('sin matchMedia todo es falso', () => {
    expect(readDisplayMode(undefined)).toEqual({ coarse: false, compact: false, rotate: false });
  });

  it('lee cada consulta', () => {
    const { matchMedia } = fakeMatchMedia(new Set([DISPLAY_QUERIES.coarse, DISPLAY_QUERIES.compact]));
    expect(readDisplayMode(matchMedia)).toEqual({ coarse: true, compact: true, rotate: false });
  });
});

describe('watchDisplayMode', () => {
  it('avisa al girar el teléfono y deja de avisar tras la baja', () => {
    const fake = fakeMatchMedia(new Set([DISPLAY_QUERIES.coarse, DISPLAY_QUERIES.rotate]));
    let calls = 0;
    const unsubscribe = watchDisplayMode(() => { calls += 1; }, fake.matchMedia);

    fake.set(DISPLAY_QUERIES.rotate, false);
    fake.set(DISPLAY_QUERIES.compact, true);
    expect(calls).toBe(2);
    expect(readDisplayMode(fake.matchMedia)).toEqual({ coarse: true, compact: true, rotate: false });

    unsubscribe();
    fake.set(DISPLAY_QUERIES.compact, false);
    expect(calls).toBe(2);
  });

  it('sin matchMedia no falla', () => {
    expect(() => watchDisplayMode(() => {}, undefined)()).not.toThrow();
  });
});
