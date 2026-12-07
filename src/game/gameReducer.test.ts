import { describe, expect, it } from 'vitest';
import { ACTIONS, GAME_STATUS, gameReducer, initialGameState, rankPlayers } from './gameReducer.js';
import type { GameState, Player } from '../types.js';

const players: Player[] = [
  { id: 'ann', name: 'Ann', type: 'human', score: 0, moves: 0, skips: 0, timeMs: 0 },
  { id: 'bot', name: 'Computer 1', type: 'computer', score: 0, moves: 0, skips: 0, timeMs: 0 },
];

function startGame(now = 1000): GameState {
  const created = gameReducer(initialGameState, {
    type: ACTIONS.START_GAME,
    payload: { gameId: 'g1', players, startingWord: 'cat', targetWord: 'dog', minimumSteps: 3 },
  });
  return begin(created, now);
}

const begin = (state: GameState, now: number): GameState => gameReducer(state, {
  type: ACTIONS.BEGIN_GAME,
  payload: { gameId: state.gameId ?? '', now },
});

const move = (state: GameState, word: string, playerId: string, now: number): GameState => gameReducer(state, {
  type: ACTIONS.SUBMIT_MOVE,
  payload: { gameId: state.gameId, turnNumber: state.turnNumber, playerId, word, now },
});

const next = (state: GameState, now: number): GameState => gameReducer(state, {
  type: ACTIONS.NEXT_PLAYER,
  payload: { gameId: state.gameId, turnNumber: state.turnNumber, now },
});

describe('gameReducer', () => {
  it('does not accept moves or turn changes until the game is begun', () => {
    const created = gameReducer(initialGameState, {
      type: ACTIONS.START_GAME,
      payload: { gameId: 'g1', players, startingWord: 'cat', targetWord: 'dog', minimumSteps: 3 },
    });
    expect(created.started).toBe(false);
    expect(created.turnStartedAt).toBeNull();
    expect(move(created, 'cot', 'ann', 2000)).toBe(created);
    expect(next(created, 2000)).toBe(created);
  });

  it('starts the turn clock when the game is begun, and only once', () => {
    const created = gameReducer(initialGameState, {
      type: ACTIONS.START_GAME,
      payload: { gameId: 'g1', players, startingWord: 'cat', targetWord: 'dog', minimumSteps: 3 },
    });
    const begun = begin(created, 5000);
    expect(begun).toMatchObject({ started: true, turnStartedAt: 5000, startedAt: 5000 });
    expect(begin(begun, 6000)).toBe(begun);
  });

  it('starts with the starting word used and the first player to move', () => {
    const state = startGame();
    expect(state.status).toBe(GAME_STATUS.PLAYING);
    expect(state.usedWords.has('cat')).toBe(true);
    expect(getPlayerId(state)).toBe('ann');
  });

  it('scores a new word, adds a repeat to the pool, and gives the pool to the next new word', () => {
    let state = startGame();
    state = move(state, 'cot', 'ann', 2000);
    expect(state.players[0].score).toBe(3);
    expect(state.awaitingNext).toBe(true);

    state = next(state, 2100);
    state = move(state, 'cat', 'bot', 2500);
    expect(state.lastResult).toMatchObject({ isRepeat: true, points: 1 });
    expect(state.pointsPool).toBe(1);

    state = next(state, 2600);
    state = move(state, 'bat', 'ann', 3000);
    expect(state.lastResult?.points).toBe(4);
    expect(state.pointsPool).toBe(0);
  });

  it('ignores moves that arrive for a stale turn, the wrong player, or while awaiting Next', () => {
    let state = startGame();
    const stale = { type: ACTIONS.SUBMIT_MOVE, payload: { gameId: 'g1', turnNumber: 0, playerId: 'ann', word: 'cot', now: 2000 } };
    expect(gameReducer(state, stale)).toBe(state);
    expect(move(state, 'cot', 'bot', 2000)).toBe(state);

    state = move(state, 'cot', 'ann', 2000);
    expect(move(state, 'cog', 'ann', 2100)).toBe(state);
  });

  it('accumulates time per player from the turn start and ends the game on the target', () => {
    let state = startGame(1000);
    state = move(state, 'cot', 'ann', 4000);
    expect(state.players[0].timeMs).toBe(3000);

    state = next(state, 9000);
    state = gameReducer(state, { type: ACTIONS.SKIP_TURN, payload: { gameId: 'g1', turnNumber: state.turnNumber, playerId: 'bot', now: 9500 } });
    expect(state.players[1]).toMatchObject({ skips: 1, timeMs: 500 });

    state = next(state, 10000);
    state = move(state, 'dot', 'ann', 11000);
    state = next(state, 11100);
    state = move(state, 'dog', 'bot', 12000);
    expect(state.status).toBe(GAME_STATUS.FINISHED);
    expect(state.endedAt).toBe(12000);
  });

  it('ranks players by score and shares a rank on ties', () => {
    const ranked = rankPlayers([
      { id: 'a', name: 'Bea', type: 'human', score: 5, moves: 0, skips: 0, timeMs: 0 },
      { id: 'b', name: 'Abe', type: 'human', score: 5, moves: 0, skips: 0, timeMs: 0 },
      { id: 'c', name: 'Cy', type: 'human', score: 2, moves: 0, skips: 0, timeMs: 0 },
    ]);
    expect(ranked.map((player) => [player.name, player.rank, player.tied])).toEqual([
      ['Abe', 1, true],
      ['Bea', 1, true],
      ['Cy', 3, false],
    ]);
  });
});

function getPlayerId(state: GameState): string {
  return state.players[state.currentPlayerIndex].id;
}
