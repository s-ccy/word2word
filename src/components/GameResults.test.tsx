import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import GameResults from './GameResults.js';
import { getWordGraph } from '../services/pathfindingService.js';
import { resetDictionaryForTests, loadDictionary } from '../services/dictionaryService.js';
import { GAME_STATUS, initialGameState } from '../game/gameReducer.js';
import type { Player } from '../types.js';

const dictionaryText = readFileSync(resolve(process.cwd(), 'dictionaries', 'words_alpha.txt'), 'utf8');

function oneLetterApart(a: string, b: string): boolean {
  let diffs = 0;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) diffs += 1;
  }
  return diffs === 1;
}

describe('GameResults suggested path', () => {
  beforeAll(async () => {
    resetDictionaryForTests();
    await loadDictionary({ fetchFn: async () => new Response(dictionaryText, { status: 200 }) });
  });

  afterEach(() => cleanup());

  it('lists a shortest path from the starting word to the target, one letter per step', () => {
    const graph = getWordGraph(3);
    const minimumSteps = graph.shortestPathLength('cat', 'dog');
    if (minimumSteps === null) throw new Error('cat and dog should be connected in the 3-letter graph');
    const players: Player[] = [{ id: 'p1', name: 'Sam', type: 'human', score: 0, moves: 0, skips: 0, timeMs: 0 }];
    const state = {
      ...initialGameState,
      status: GAME_STATUS.FINISHED,
      wordLength: 3,
      startingWord: 'cat',
      targetWord: 'dog',
      minimumSteps,
      startedAt: 0,
      endedAt: 1000,
      players,
    };

    render(<GameResults state={state} onPlayAgain={() => {}} onChangeLength={() => {}} onMainMenu={() => {}} />);

    const section = screen.getByRole('region', { name: 'Suggested path' });
    const words = within(section).getAllByRole('listitem').map((item) => (item.textContent ?? '').trim());
    expect(words[0]).toBe('cat');
    expect(words.at(-1)).toBe('dog');
    expect(words).toHaveLength(minimumSteps + 1);
    for (let i = 1; i < words.length; i += 1) {
      expect(oneLetterApart(words[i - 1], words[i])).toBe(true);
    }
  });
});
