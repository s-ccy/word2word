import { findCandidatePaths, MAX_CANDIDATE_PATHS, type WordGraph } from './pathfindingService.js';
import { checkTransformation } from '../game/wordValidation.js';
import { NEW_WORD_POINTS, REPEAT_WORD_POINTS, REPEAT_POOL_INCREMENT } from '../game/scoring.js';

/**
 * Weight given to the pool a repeated word adds. The pool is shared, so it is only partly
 * "owned" by the computer; this keeps new words preferred unless they are unavailable.
 */
export const POOL_CARRY_WEIGHT = 0.75;

export type ComputerDecision =
  | { type: 'skip'; reason: string }
  | { type: 'move'; word: string; isRepeat: boolean; reason: string };

export interface ChooseComputerMoveOptions {
  graph: WordGraph;
  currentWord: string;
  targetWord: string;
  distancesToTarget: Map<string, number>;
  usedWords: Set<string>;
  pointsPool: number;
  random?: () => number;
  maxPaths?: number;
}

const skip = (reason: string): ComputerDecision => ({ type: 'skip', reason });

/**
 * Decides the computer's move for its turn. The result is always either a valid dictionary move
 * or a skip. Priority rules:
 *  1. Take the target when it is one step away.
 *  2. Otherwise consider the first step of up to MAX_CANDIDATE_PATHS shortest paths.
 *  3. Pick the candidate with the best estimated value (new words beat repeats unless the pool is small).
 *  4. Skip when no valid candidate exists.
 */
export function chooseComputerMove({
  graph,
  currentWord,
  targetWord,
  distancesToTarget,
  usedWords,
  pointsPool,
  random = Math.random,
  maxPaths = MAX_CANDIDATE_PATHS,
}: ChooseComputerMoveOptions): ComputerDecision {
  if (currentWord === targetWord) {
    return skip('already-at-target');
  }

  if (graph.neighbours(currentWord).includes(targetWord)) {
    return { type: 'move', word: targetWord, isRepeat: usedWords.has(targetWord), reason: 'target-in-one-step' };
  }

  const paths = findCandidatePaths(graph, currentWord, distancesToTarget, { maxPaths, random });
  const candidates: string[] = [];
  const seen = new Set<string>();
  for (const path of paths) {
    const word = path[1];
    if (seen.has(word)) {
      continue;
    }
    seen.add(word);
    if (
      graph.has(word)
      && checkTransformation(currentWord, word).valid
      && distancesToTarget.has(word)
    ) {
      candidates.push(word);
    }
  }

  if (candidates.length === 0) {
    return skip('no-suitable-move');
  }

  let best: { word: string; isRepeat: boolean; value: number } | null = null;
  for (const word of candidates) {
    const isRepeat = usedWords.has(word);
    const value = isRepeat
      ? REPEAT_WORD_POINTS + POOL_CARRY_WEIGHT * (pointsPool + REPEAT_POOL_INCREMENT)
      : NEW_WORD_POINTS + pointsPool;
    if (!best || value > best.value) {
      best = { word, isRepeat, value };
    }
  }

  if (!best) {
    return skip('no-suitable-move');
  }
  return { type: 'move', word: best.word, isRepeat: best.isRepeat, reason: 'best-candidate' };
}
