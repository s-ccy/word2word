import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, beforeAll } from 'vitest';
import { effectiveMinSteps, generateWordPair, WordPairError } from './wordPairGenerator.js';
import { loadDictionary, resetDictionaryForTests, getWordsByLength } from '../services/dictionaryService.js';
import { getWordGraph } from '../services/pathfindingService.js';

const dictionaryPath = resolve(process.cwd(), 'dictionaries', 'words_alpha.txt');

describe('generateWordPair with the real dictionary', () => {
  beforeAll(async () => {
    resetDictionaryForTests();
    const text = readFileSync(dictionaryPath, 'utf8');
    await loadDictionary({
      fetchFn: async () => new Response(text, { status: 200 }),
    });
  });

  it.each([
    [3, 6],
    [8, 6],
    [16, 2],
  ])('returns a reachable pair of %i-letter words at %i minimum steps', (length, minSteps) => {
    const words = getWordsByLength(length);
    const graph = getWordGraph(length);
    const pair = generateWordPair({ words, graph, minSteps, random: () => Math.random() });

    expect(pair.startingWord).toHaveLength(length);
    expect(pair.targetWord).toHaveLength(length);
    expect(pair.startingWord).not.toBe(pair.targetWord);
    expect(pair.minimumSteps).toBeGreaterThanOrEqual(minSteps);
    expect(graph.has(pair.startingWord)).toBe(true);
    expect(graph.has(pair.targetWord)).toBe(true);
  }, 20000);

  it('cannot find a 6-step pair for 16-letter words, so the game reports it', () => {
    const graph = getWordGraph(16);
    let caught: unknown;
    try {
      generateWordPair({ words: getWordsByLength(16), graph, maxAttempts: 5, fallbackStarts: 200 });
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(WordPairError);
    expect((caught as WordPairError).code).toBe('NO_REACHABLE_PAIR');
  }, 20000);

  it('reports insufficient words instead of looping', () => {
    const graph = getWordGraph(3);
    expect(() => generateWordPair({ words: ['cat'], graph })).toThrow(WordPairError);
  });

  it('caps the minimum steps only for 16-letter words', () => {
    expect(effectiveMinSteps(16, 6)).toBe(2);
    expect(effectiveMinSteps(16, 1)).toBe(1);
    expect(effectiveMinSteps(8, 6)).toBe(6);
  });
});
