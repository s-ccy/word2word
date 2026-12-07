import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SETTINGS_KEY, createDefaultSettings, loadSettings, saveSettings } from './storageService.js';
import type { Settings } from '../types.js';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => (data.has(key) ? (data.get(key) ?? null) : null),
    setItem: (key: string, value: string) => {
      data.set(key, String(value));
    },
  } as Storage;
}

describe('storageService settings', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('falls back to defaults when the stored JSON is corrupt', () => {
    const storage = createMemoryStorage({ [SETTINGS_KEY]: '{not json' });
    expect(loadSettings(storage).orderMode).toBe(createDefaultSettings().orderMode);
    expect(console.warn).toHaveBeenCalled();
  });

  it('replaces an invalid roster and keeps valid fields', () => {
    const storage = createMemoryStorage({
      [SETTINGS_KEY]: JSON.stringify({
        roster: [{ id: 'x', type: 'computer' }],
        orderMode: 'custom',
        soundEnabled: false,
        thinkingDelay: 'fast',
      }),
    });
    const settings = loadSettings(storage);
    expect(settings.roster.some((entry) => entry.type === 'human')).toBe(true);
    expect(settings).toMatchObject({ orderMode: 'custom', soundEnabled: false, thinkingDelay: 'fast' });
  });

  it('round-trips a valid settings object', () => {
    const storage = createMemoryStorage();
    const settings: Settings = {
      roster: [{ id: 'h1', type: 'human', name: 'Sam' }, { id: 'c1', type: 'computer' }],
      orderMode: 'custom',
      soundEnabled: true,
      minSteps: 8,
      thinkingDelay: 'off',
      dictionary: 'alpha',
    };
    expect(saveSettings(settings, storage)).toBe(true);
    expect(loadSettings(storage)).toEqual(settings);
  });

  it('defaults to the common dictionary when the stored value is unknown or missing', () => {
    expect(createDefaultSettings().dictionary).toBe('common');
    const storage = createMemoryStorage({
      [SETTINGS_KEY]: JSON.stringify({ dictionary: 'missing.txt', orderMode: 'custom' }),
    });
    expect(loadSettings(storage)).toMatchObject({ dictionary: 'common', orderMode: 'custom' });
  });
});
