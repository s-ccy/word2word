/// <reference types="vite/client" />

export interface DictionaryOption {
  key: string;
  label: string;
  description: string;
  /** File name in the project root. It is served at `/<file>` and bundled into `dist/`. */
  file: string;
}

/** To add a dictionary, append an entry here. The key type, Options screen and build pick it up automatically. */
export const DICTIONARIES = [
  {
    key: 'common',
    label: 'Common words',
    description: 'Everyday English words. A smaller list that suits most players.',
    file: 'words_common.txt',
  },
  {
    key: 'alpha',
    label: 'Full word list',
    description: 'A large list that includes uncommon and obscure words.',
    file: 'words_alpha.txt',
  },
] as const satisfies readonly DictionaryOption[];

export type DictionaryKey = (typeof DICTIONARIES)[number]['key'];

export const DEFAULT_DICTIONARY_KEY: DictionaryKey = 'common';

export function isDictionaryKey(value: unknown): value is DictionaryKey {
  return DICTIONARIES.some((option) => option.key === value);
}

export function getDictionaryOption(key: DictionaryKey): DictionaryOption {
  const option = DICTIONARIES.find((candidate) => candidate.key === key);
  if (!option) {
    throw new Error(`Unknown dictionary: ${String(key)}`);
  }
  return option;
}

export function dictionaryUrl(
  file: string,
  base: string = import.meta.env?.BASE_URL ?? '/',
): string {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${file}`;
}

export function dictionarySourceFile(file: string): string {
  return `dictionaries/${file}`;
}
