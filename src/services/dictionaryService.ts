import {
  DEFAULT_DICTIONARY_KEY,
  dictionaryUrl,
  getDictionaryOption,
  isDictionaryKey,
} from './dictionaryCatalog.js';
import type { DictionaryKey } from './dictionaryCatalog.js';

export const MIN_WORD_LENGTH = 3;
export const MAX_WORD_LENGTH = 16;

const ALPHABETIC_WORD = /^[a-z]+$/;
const HAS_VOWELS = /[aeiou]/;

export type DictionaryErrorCode = 'REQUEST_FAILED' | 'NOT_FOUND' | 'EMPTY' | 'PROCESSING_FAILED' | 'NOT_READY';

export class DictionaryError extends Error {
  readonly code: DictionaryErrorCode;

  constructor(code: DictionaryErrorCode, message: string) {
    super(message);
    this.name = 'DictionaryError';
    this.code = code;
  }
}

export interface ParsedDictionary {
  words: Set<string>;
  wordsByLength: Map<number, string[]>;
  skippedCount: number;
}

export type DictionaryState =
  | { status: 'idle'; error: null; data: null }
  | { status: 'loading'; error: null; data: null }
  | { status: 'ready'; error: null; data: ParsedDictionary }
  | { status: 'error'; error: DictionaryError; data: null };

export type DictionaryListener = (state: DictionaryState) => void;

export interface DictionaryStats {
  status: DictionaryState['status'];
  totalWords: number;
  countsByLength: Record<number, number>;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Pure parser: normalises, de-duplicates, validates and indexes dictionary text.
 */
export function parseDictionaryText(text: string): ParsedDictionary {
  const words = new Set<string>();
  let skippedCount = 0;

  for (const rawLine of text.split(/\r?\n/)) {
    const word = rawLine.trim().toLowerCase();
    if (!word) {
      continue;
    }
    if (!ALPHABETIC_WORD.test(word)) {
      skippedCount += 1;
      continue;
    }
    if (!HAS_VOWELS.test(word)) {
      skippedCount += 1;
      continue;
    }
    words.add(word);
  }

  const wordsByLength = new Map<number, string[]>();
  for (let length = MIN_WORD_LENGTH; length <= MAX_WORD_LENGTH; length += 1) {
    wordsByLength.set(length, []);
  }
  for (const word of words) {
    const bucket = wordsByLength.get(word.length);
    if (bucket) {
      bucket.push(word);
    }
  }

  return { words, wordsByLength, skippedCount };
}

export function onlineDictionaryLink(word: string): string {
  // For example: https://www.dictionary.com/browse/welted
  return `https://www.dictionary.com/browse/${encodeURIComponent(word)}`;
}

let state: DictionaryState = { status: 'idle', error: null, data: null };
let loadedKey: DictionaryKey | null = null;
let loadPromise: Promise<ParsedDictionary> | null = null;
let loadPromiseKey: DictionaryKey | null = null;
let latestRequestId = 0;
const listeners = new Set<DictionaryListener>();

function setState(nextState: DictionaryState): void {
  state = nextState;
  for (const listener of listeners) {
    listener(state);
  }
}

export function getDictionaryState(): DictionaryState {
  return state;
}

export function subscribeToDictionary(listener: DictionaryListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export interface LoadDictionaryOptions {
  key?: DictionaryKey;
  fetchFn?: typeof fetch;
}

/**
 * Loads and processes the chosen dictionary. Repeated calls for the same key share one load.
 * Asking for a different key replaces the loaded word list; a superseded load is ignored.
 * A failed load can be retried.
 */
export function loadDictionary({
  key = DEFAULT_DICTIONARY_KEY,
  fetchFn = globalThis.fetch,
}: LoadDictionaryOptions = {}): Promise<ParsedDictionary> {
  if (state.status === 'ready' && loadedKey === key) {
    return Promise.resolve(state.data);
  }
  if (loadPromise && loadPromiseKey === key) {
    return loadPromise;
  }

  const requestId = ++latestRequestId;
  const isCurrent = () => requestId === latestRequestId;
  setState({ status: 'loading', error: null, data: null });

  const run = async (): Promise<ParsedDictionary> => {
    if (!isDictionaryKey(key)) {
      throw new DictionaryError('NOT_FOUND', `Unknown dictionary "${String(key)}".`);
    }
    const url = dictionaryUrl(getDictionaryOption(key).file);

    let response: Response;
    try {
      response = await fetchFn(url);
    } catch (cause) {
      throw new DictionaryError('REQUEST_FAILED', `Could not request the dictionary (${messageOf(cause)}).`);
    }
    if (response.status === 404) {
      throw new DictionaryError('NOT_FOUND', `The dictionary file was not found at ${url}.`);
    }
    if (!response.ok) {
      throw new DictionaryError('REQUEST_FAILED', `The dictionary request failed with status ${response.status}.`);
    }

    const text = await response.text();
    if (!text.trim()) {
      throw new DictionaryError('EMPTY', 'The dictionary file is empty.');
    }

    let data: ParsedDictionary;
    try {
      data = parseDictionaryText(text);
    } catch (cause) {
      throw new DictionaryError('PROCESSING_FAILED', `The dictionary could not be processed (${messageOf(cause)}).`);
    }
    if (data.words.size === 0) {
      throw new DictionaryError('EMPTY', 'The dictionary contains no valid words.');
    }

    if (isCurrent()) {
      loadedKey = key;
      setState({ status: 'ready', error: null, data });
    }
    return data;
  };

  const promise: Promise<ParsedDictionary> = run().catch((error: unknown) => {
    const dictionaryError = error instanceof DictionaryError
      ? error
      : new DictionaryError('PROCESSING_FAILED', messageOf(error));
    if (isCurrent()) {
      setState({ status: 'error', error: dictionaryError, data: null });
    }
    if (loadPromise === promise) {
      loadPromise = null;
      loadPromiseKey = null;
    }
    throw dictionaryError;
  });
  loadPromise = promise;
  loadPromiseKey = key;

  return promise;
}

function requireData(): ParsedDictionary {
  if (state.status !== 'ready') {
    throw new DictionaryError('NOT_READY', 'The dictionary is not loaded yet.');
  }
  return state.data;
}

export function isValidWord(word: string): boolean {
  return requireData().words.has(word);
}

export function getWordsByLength(length: number): string[] {
  return requireData().wordsByLength.get(length) ?? [];
}

export function getRandomWord(length: number, random: () => number = Math.random): string | null {
  const words = getWordsByLength(length);
  if (words.length === 0) {
    return null;
  }
  return words[Math.floor(random() * words.length)];
}

export function getDictionaryStats(): DictionaryStats {
  if (state.status !== 'ready') {
    return { status: state.status, totalWords: 0, countsByLength: {} };
  }
  const countsByLength: Record<number, number> = {};
  for (const [length, words] of state.data.wordsByLength) {
    countsByLength[length] = words.length;
  }
  return { status: state.status, totalWords: state.data.words.size, countsByLength };
}

/** Test helper: resets the module-level singleton. */
export function resetDictionaryForTests(): void {
  state = { status: 'idle', error: null, data: null };
  loadedKey = null;
  loadPromise = null;
  loadPromiseKey = null;
  latestRequestId += 1;
  listeners.clear();
}
