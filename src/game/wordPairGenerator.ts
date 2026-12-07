import type { WordGraph } from '../services/pathfindingService.js';

export type WordPairErrorCode = 'INSUFFICIENT_WORDS' | 'NO_REACHABLE_PAIR';

export class WordPairError extends Error {
  readonly code: WordPairErrorCode;

  constructor(code: WordPairErrorCode, message: string) {
    super(message);
    this.name = 'WordPairError';
    this.code = code;
  }
}

export const DEFAULT_MIN_STEPS = 6;

/** Longest minimum-step requirement that is reliably reachable for each word length. */
const MAX_MIN_STEPS_BY_LENGTH: Record<number, number> = { 16: 2 };

/** Caps the requested minimum steps for word lengths where long paths are rarely reachable. */
export function effectiveMinSteps(wordLength: number, requested: number): number {
  const cap = MAX_MIN_STEPS_BY_LENGTH[wordLength];
  return cap === undefined ? requested : Math.min(requested, cap);
}

export interface WordPair {
  startingWord: string;
  targetWord: string;
  minimumSteps: number;
}

export interface GenerateWordPairOptions {
  words: string[];
  graph: WordGraph;
  random?: () => number;
  maxAttempts?: number;
  fallbackStarts?: number;
  minSteps?: number;
  maxNodes?: number;
}

/**
 * Picks a starting word and a reachable target word of the same length.
 *
 * Random starts are tried first. Each start runs one bounded BFS, which both proves reachability
 * and yields the minimum step count, so accepted pairs are always connected.
 * If random starts fail (common for long words, which are often isolated), a fallback scans a
 * shuffled list of candidate starts before giving up with a WordPairError.
 */
export function generateWordPair({
  words,
  graph,
  random = Math.random,
  maxAttempts = 40,
  fallbackStarts = 2000,
  minSteps = DEFAULT_MIN_STEPS,
  maxNodes,
}: GenerateWordPairOptions): WordPair {
  if (words.length < 2) {
    throw new WordPairError('INSUFFICIENT_WORDS', 'There are not enough dictionary words of this length.');
  }

  const tryStart = (start: string): WordPair | null => {
    const { distances } = graph.distancesFrom(start, { maxNodes });
    const candidates: { word: string; distance: number }[] = [];
    for (const [word, distance] of distances) {
      if (distance >= minSteps) {
        candidates.push({ word, distance });
      }
    }
    if (candidates.length === 0) {
      return null;
    }
    const chosen = candidates[Math.floor(random() * candidates.length)];
    return { startingWord: start, targetWord: chosen.word, minimumSteps: chosen.distance };
  };

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const pair = tryStart(words[Math.floor(random() * words.length)]);
    if (pair) {
      return pair;
    }
  }

  const shuffledStarts = [...words];
  for (let index = shuffledStarts.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffledStarts[index], shuffledStarts[swapIndex]] = [shuffledStarts[swapIndex], shuffledStarts[index]];
  }
  for (const start of shuffledStarts.slice(0, fallbackStarts)) {
    const pair = tryStart(start);
    if (pair) {
      return pair;
    }
  }

  throw new WordPairError(
    'NO_REACHABLE_PAIR',
    'Could not find a reachable start and target for this word length. Please choose a different length.',
  );
}
