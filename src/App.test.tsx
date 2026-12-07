import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.js';
import { SETTINGS_KEY } from './services/storageService.js';
import { resetDictionaryForTests } from './services/dictionaryService.js';

const dictionaryText = readFileSync(resolve(process.cwd(), 'dictionaries', 'words_alpha.txt'), 'utf8');

describe('App', () => {
  beforeEach(() => {
    resetDictionaryForTests();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, text: async () => dictionaryText })));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      roster: [{ id: 'h1', type: 'human', name: 'Sam' }, { id: 'c1', type: 'computer' }],
      orderMode: 'custom',
      soundEnabled: false,
      thinkingDelay: 'off',
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('plays a three-letter game with a rejected word, a skip, and a computer turn', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Start game' }));
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(await screen.findByRole('button', { name: /^3 letters/ }));

    await user.click(await screen.findByRole('button', { name: 'Start game' }));
    const input = await screen.findByRole('textbox');
    await user.type(input, 'a');
    await user.click(screen.getByRole('button', { name: 'Submit word' }));
    expect(await screen.findByRole('alert')).not.toHaveTextContent('');

    await user.click(screen.getByRole('button', { name: 'Skip turn' }));
    await user.click(screen.getByRole('button', { name: 'Next player' }));

    await waitFor(
      () => expect(screen.getByRole('button', { name: 'Next player' })).toBeInTheDocument(),
      { timeout: 10000 },
    );
    const scoreboard = screen.getByRole('table');
    expect(within(scoreboard).getByText(/Computer 1/)).toBeInTheDocument();
  }, 30000);
});
