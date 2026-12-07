import { shuffleInPlace } from '../services/pathfindingService.js';
import type { HumanEntry, ComputerEntry, OrderMode, Player, RosterEntry } from '../types.js';

export const MIN_TOTAL_PLAYERS = 2;
export const MAX_TOTAL_PLAYERS = 8;
export const MIN_HUMAN_PLAYERS = 1;
export const MAX_NAME_LENGTH = 20;

export interface NameValidation {
  valid: boolean;
  message: string;
  value: string;
}

export interface RosterValidation {
  valid: boolean;
  errors: string[];
}

export function createId(): string {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createHumanEntry(name: string): HumanEntry {
  return { id: createId(), type: 'human', name };
}

export function createComputerEntry(): ComputerEntry {
  return { id: createId(), type: 'computer' };
}

export function normalizePlayerName(name: unknown): string {
  return String(name ?? '').replace(/\s+/g, ' ').trim();
}

export function validatePlayerName(name: unknown): NameValidation {
  const value = normalizePlayerName(name);
  if (!value) {
    return { valid: false, message: 'Player names cannot be blank.', value };
  }
  if (value.length > MAX_NAME_LENGTH) {
    return { valid: false, message: `Player names can be at most ${MAX_NAME_LENGTH} characters.`, value };
  }
  return { valid: true, message: '', value };
}

/**
 * A roster is the ordered list of participants (human and computer) that forms the turn order.
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateRoster(roster: RosterEntry[]): RosterValidation {
  const errors: string[] = [];
  const humans = roster.filter((entry): entry is HumanEntry => entry.type === 'human');
  if (roster.length < MIN_TOTAL_PLAYERS) {
    errors.push(`A game needs at least ${MIN_TOTAL_PLAYERS} players.`);
  }
  if (roster.length > MAX_TOTAL_PLAYERS) {
    errors.push(`A game can have at most ${MAX_TOTAL_PLAYERS} players.`);
  }
  if (humans.length < MIN_HUMAN_PLAYERS) {
    errors.push('Add at least one human player.');
  }
  for (const human of humans) {
    const check = validatePlayerName(human.name);
    if (!check.valid) {
      errors.push(check.message);
      break;
    }
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Turns a roster into in-game player records. Computer players are named "Computer 1", "Computer 2", ...
 * in the order they appear in the roster.
 */
export function buildGamePlayers(
  roster: RosterEntry[],
  orderedEntries: RosterEntry[] = roster,
): Player[] {
  let computerCount = 0;
  const namesById = new Map<string, string>();
  for (const entry of roster) {
    if (entry.type === 'computer') {
      computerCount += 1;
      namesById.set(entry.id, `Computer ${computerCount}`);
    }
  }
  return orderedEntries.map((entry) => ({
    id: entry.id,
    name: entry.type === 'human' ? normalizePlayerName(entry.name) : (namesById.get(entry.id) ?? 'Computer'),
    type: entry.type,
    score: 0,
    moves: 0,
    skips: 0,
    timeMs: 0,
  }));
}

/** Returns a new ordering of the roster: random shuffle or the user's custom order. */
export function orderRoster(
  roster: RosterEntry[],
  mode: OrderMode,
  random: () => number = Math.random,
): RosterEntry[] {
  if (mode === 'random') {
    return shuffleInPlace([...roster], random);
  }
  return [...roster];
}
