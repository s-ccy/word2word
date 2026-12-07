import {
  MAX_NAME_LENGTH,
  MAX_TOTAL_PLAYERS,
  MIN_TOTAL_PLAYERS,
  createComputerEntry,
  createHumanEntry,
  validateRoster,
} from '../game/players.js';
import type { OrderMode, RosterEntry, Settings, ThinkingDelayKey } from '../types.js';
import { DEFAULT_DICTIONARY_KEY, isDictionaryKey } from './dictionaryCatalog.js';

export const SETTINGS_KEY = 'word2word.settings';
export const ORDER_MODES: readonly OrderMode[] = ['random', 'custom'];

export interface ThinkingDelay {
  minMs: number;
  maxMs: number;
  label: string;
}

export const THINKING_DELAYS: Readonly<Record<ThinkingDelayKey, ThinkingDelay>> = Object.freeze({
  off: { minMs: 0, maxMs: 0, label: 'Off' },
  fast: { minMs: 200, maxMs: 500, label: 'Fast' },
  normal: { minMs: 500, maxMs: 1200, label: 'Normal' },
});

export function createDefaultSettings(): Settings {
  return {
    roster: [createHumanEntry('Player 1'), createComputerEntry()],
    orderMode: 'random',
    soundEnabled: true,
    minSteps: 6,
    thinkingDelay: 'normal',
    dictionary: DEFAULT_DICTIONARY_KEY,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isOrderMode(value: unknown): value is OrderMode {
  return (ORDER_MODES as readonly unknown[]).includes(value);
}

function isThinkingDelayKey(value: unknown): value is ThinkingDelayKey {
  return typeof value === 'string' && Object.hasOwn(THINKING_DELAYS, value);
}

function sanitizeRoster(rawRoster: unknown): RosterEntry[] | null {
  if (!Array.isArray(rawRoster)) return null;
  const roster: RosterEntry[] = [];
  for (const raw of rawRoster) {
    if (!isPlainObject(raw)) return null;
    const { id, type, name } = raw;
    if (typeof id !== 'string' || id.length === 0) return null;
    if (type === 'human') {
      if (typeof name !== 'string') return null;
      roster.push({ id, type: 'human', name: name.slice(0, MAX_NAME_LENGTH) });
    } else if (type === 'computer') {
      roster.push({ id, type: 'computer' });
    } else {
      return null;
    }
  }
  const ids = new Set(roster.map((entry) => entry.id));
  if (ids.size !== roster.length) return null;
  if (roster.length < MIN_TOTAL_PLAYERS || roster.length > MAX_TOTAL_PLAYERS) return null;
  return validateRoster(roster).valid ? roster : null;
}

/**
 * Validates stored settings field by field. Any invalid field falls back to its default,
 * so a corrupted or outdated value never blocks the app from starting.
 */
export function sanitizeSettings(raw: unknown): Settings {
  const defaults = createDefaultSettings();
  if (!isPlainObject(raw)) return defaults;
  const { roster, orderMode, soundEnabled, minSteps, thinkingDelay, dictionary } = raw;
  return {
    roster: sanitizeRoster(roster) ?? defaults.roster,
    orderMode: isOrderMode(orderMode) ? orderMode : defaults.orderMode,
    soundEnabled: typeof soundEnabled === 'boolean' ? soundEnabled : defaults.soundEnabled,
    minSteps: typeof minSteps === 'number' && Number.isInteger(minSteps) && minSteps > 0 ? minSteps : defaults.minSteps,
    thinkingDelay: isThinkingDelayKey(thinkingDelay) ? thinkingDelay : defaults.thinkingDelay,
    dictionary: isDictionaryKey(dictionary) ? dictionary : defaults.dictionary,
  };
}

export function loadSettings(storage: Storage = globalThis.localStorage): Settings {
  try {
    const stored = storage.getItem(SETTINGS_KEY);
    if (stored === null) return createDefaultSettings();
    return sanitizeSettings(JSON.parse(stored));
  } catch (error: unknown) {
    console.warn('Could not read saved settings; using defaults.', error);
    return createDefaultSettings();
  }
}

export function saveSettings(settings: Settings, storage: Storage = globalThis.localStorage): boolean {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(sanitizeSettings(settings)));
    return true;
  } catch (error: unknown) {
    console.warn('Could not save settings.', error);
    return false;
  }
}

