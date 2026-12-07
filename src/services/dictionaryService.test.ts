import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDictionaryState, loadDictionary, resetDictionaryForTests } from './dictionaryService.js';

function fetchReturning(text: string) {
  return vi.fn(async (_input: RequestInfo | URL) => new Response(text, { status: 200 }));
}

describe('loadDictionary with dictionary choice', () => {
  beforeEach(() => {
    resetDictionaryForTests();
  });

  it('requests the file of the chosen dictionary', async () => {
    const fetchFn = fetchReturning('cats\ndogs\n');
    await loadDictionary({ key: 'alpha', fetchFn });
    expect(fetchFn).toHaveBeenCalledWith('/words_alpha.txt');
  });

  it('defaults to the common dictionary', async () => {
    const fetchFn = fetchReturning('cats\n');
    await loadDictionary({ fetchFn });
    expect(fetchFn).toHaveBeenCalledWith('/words_common.txt');
  });

  it('reloads when a different dictionary is chosen and keeps the new word list', async () => {
    await loadDictionary({ key: 'common', fetchFn: fetchReturning('cats\n') });
    const alphaFetch = fetchReturning('cats\ndogs\nbirds\n');

    const data = await loadDictionary({ key: 'alpha', fetchFn: alphaFetch });

    expect(alphaFetch).toHaveBeenCalledWith('/words_alpha.txt');
    expect(data.words.size).toBe(3);
    expect(getDictionaryState()).toMatchObject({ status: 'ready', data: { words: data.words } });
  });
});
