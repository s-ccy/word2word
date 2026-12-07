export type MoveErrorReason =
  | 'EMPTY'
  | 'INVALID_CHARACTERS'
  | 'WRONG_LENGTH'
  | 'UNCHANGED'
  | 'MULTIPLE_LETTERS'
  | 'NOT_IN_DICTIONARY'
  | 'NOT_YOUR_TURN';

export type TransformationResult =
  | { valid: true }
  | { valid: false; reason: MoveErrorReason; message: string };

export type MoveResult =
  | { valid: true; word: string }
  | { valid: false; reason: MoveErrorReason; message: string; word?: string };

export const MOVE_ERROR_MESSAGES = {
  EMPTY: 'Enter a word first.',
  INVALID_CHARACTERS: 'Words can only contain letters A to Z.',
  WRONG_LENGTH: (length: number) => `The new word must contain exactly ${length} letters.`,
  UNCHANGED: 'That is the current word. Change one letter to make a move.',
  MULTIPLE_LETTERS: 'You can only change one letter per step.',
  NOT_IN_DICTIONARY: 'This word is not in the dictionary.',
} as const;

export function normalizeWord(input: unknown): string {
  return String(input ?? '').trim().toLowerCase();
}

export function countChangedLetters(from: string, to: string): number {
  if (from.length !== to.length) {
    return Number.POSITIVE_INFINITY;
  }
  let changed = 0;
  for (let index = 0; index < from.length; index += 1) {
    if (from[index] !== to[index]) {
      changed += 1;
    }
  }
  return changed;
}

/**
 * Structural rules for a single step: same length, exactly one changed letter, not the same word.
 * Dictionary membership is checked separately by {@link validateMove}.
 */
export function checkTransformation(currentWord: string, nextWord: string): TransformationResult {
  if (nextWord.length !== currentWord.length) {
    return { valid: false, reason: 'WRONG_LENGTH', message: MOVE_ERROR_MESSAGES.WRONG_LENGTH(currentWord.length) };
  }
  const changed = countChangedLetters(currentWord, nextWord);
  if (changed === 0) {
    return { valid: false, reason: 'UNCHANGED', message: MOVE_ERROR_MESSAGES.UNCHANGED };
  }
  if (changed > 1) {
    return { valid: false, reason: 'MULTIPLE_LETTERS', message: MOVE_ERROR_MESSAGES.MULTIPLE_LETTERS };
  }
  return { valid: true };
}

/**
 * Validates a player's proposed word against the current word.
 * `proposedWord` is raw user input.
 */
export function validateMove({
  currentWord,
  proposedWord,
  isInDictionary,
}: {
  currentWord: string;
  proposedWord: string;
  isInDictionary: (word: string) => boolean;
}): MoveResult {
  const word = normalizeWord(proposedWord);
  if (!word) {
    return { valid: false, reason: 'EMPTY', message: MOVE_ERROR_MESSAGES.EMPTY };
  }
  if (!/^[a-z]+$/.test(word)) {
    return { valid: false, reason: 'INVALID_CHARACTERS', message: MOVE_ERROR_MESSAGES.INVALID_CHARACTERS };
  }

  const transformation = checkTransformation(currentWord, word);
  if (!transformation.valid) {
    return { ...transformation, word };
  }
  if (!isInDictionary(word)) {
    return { valid: false, reason: 'NOT_IN_DICTIONARY', message: MOVE_ERROR_MESSAGES.NOT_IN_DICTIONARY, word };
  }
  return { valid: true, word };
}
