import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import GameBoard from './GameBoard.js';
import { GAME_STATUS, initialGameState } from '../game/gameReducer.js';
import type { GameState, Player } from '../types.js';

afterEach(cleanup);

const players: Player[] = [
  { id: 'ann', name: 'Ann', type: 'human', score: 0, moves: 0, skips: 0, timeMs: 0 },
  { id: 'bot', name: 'Computer 1', type: 'computer', score: 0, moves: 0, skips: 0, timeMs: 0 },
];

const notStarted: GameState = {
  ...initialGameState,
  gameId: 'g1',
  status: GAME_STATUS.PLAYING,
  started: false,
  players,
  turnNumber: 1,
  startingWord: 'cat',
  currentWord: 'cat',
  targetWord: 'dog',
  minimumSteps: 3,
  wordLength: 3,
  usedWords: new Set(['cat']),
};

function renderBoard(state: GameState, onBegin = vi.fn()) {
  render(
    <GameBoard
      state={state}
      currentPlayer={players[0]}
      onBegin={onBegin}
      onSubmit={vi.fn()}
      onSkip={vi.fn()}
      onNext={vi.fn()}
      onQuit={vi.fn()}
    />,
  );
  return onBegin;
}

describe('GameBoard before the game starts', () => {
  it('shows the status panel and a Start game button, but no current player or word input', () => {
    renderBoard(notStarted);
    expect(screen.getByText('cat', { selector: '.current-word' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start game' })).toBeInTheDocument();
    expect(screen.getByText('Not started', { selector: '.turn-status' })).toBeInTheDocument();
    expect(document.querySelector('.turn-status strong')).toBeNull();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('calls onBegin when Start game is clicked', async () => {
    const onBegin = renderBoard(notStarted);
    await userEvent.click(screen.getByRole('button', { name: 'Start game' }));
    expect(onBegin).toHaveBeenCalledTimes(1);
  });

  it('shows the current player and the word input once the game has started', () => {
    renderBoard({ ...notStarted, started: true, turnStartedAt: 1000, startedAt: 1000 });
    expect(screen.queryByRole('button', { name: 'Start game' })).not.toBeInTheDocument();
    expect(screen.getAllByText('Ann').length).toBeGreaterThan(0);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });
});
