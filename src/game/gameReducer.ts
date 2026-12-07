import { checkTransformation } from './wordValidation.js';
import { scoreWordMove, scoreSkip } from './scoring.js';
import type { GameState, Player, RankedPlayer } from '../types.js';

export const GAME_STATUS = Object.freeze({
  IDLE: 'idle',
  PLAYING: 'playing',
  FINISHED: 'finished',
} as const);

export const ACTIONS = Object.freeze({
  START_GAME: 'START_GAME',
  BEGIN_GAME: 'BEGIN_GAME',
  SUBMIT_MOVE: 'SUBMIT_MOVE',
  SKIP_TURN: 'SKIP_TURN',
  NEXT_PLAYER: 'NEXT_PLAYER',
  RESET: 'RESET',
} as const);

interface TurnStamp {
  gameId: string | null;
  turnNumber: number;
}

export interface StartGamePayload {
  gameId: string;
  players: Player[];
  startingWord: string;
  targetWord: string;
  minimumSteps: number;
}

export interface BeginGamePayload {
  gameId: string;
  now: number;
}

export interface SubmitMovePayload extends TurnStamp {
  playerId: string;
  word: string;
  now: number;
}

export interface SkipTurnPayload extends TurnStamp {
  playerId: string;
  now: number;
}

export interface NextPlayerPayload extends TurnStamp {
  now: number;
}

export type GameAction =
  | { type: typeof ACTIONS.START_GAME; payload: StartGamePayload }
  | { type: typeof ACTIONS.BEGIN_GAME; payload: BeginGamePayload }
  | { type: typeof ACTIONS.SUBMIT_MOVE; payload: SubmitMovePayload }
  | { type: typeof ACTIONS.SKIP_TURN; payload: SkipTurnPayload }
  | { type: typeof ACTIONS.NEXT_PLAYER; payload: NextPlayerPayload }
  | { type: typeof ACTIONS.RESET };

export const initialGameState: GameState = Object.freeze({
  gameId: null,
  status: GAME_STATUS.IDLE,
  started: false,
  players: [],
  currentPlayerIndex: 0,
  turnNumber: 0,
  awaitingNext: false,
  turnStartedAt: null,
  startedAt: null,
  endedAt: null,
  wordLength: 0,
  startingWord: '',
  targetWord: '',
  minimumSteps: 0,
  currentWord: '',
  usedWords: new Set<string>(),
  pointsPool: 0,
  wordHistory: [],
  lastResult: null,
});

export function getCurrentPlayer(state: GameState): Player | null {
  return state.players[state.currentPlayerIndex] ?? null;
}

/** Ignores any action that does not match the live game, turn, player, and phase. */
function isActionCurrent(state: GameState, action: TurnStamp, requireAwaitingNext: boolean): boolean {
  if (state.status !== GAME_STATUS.PLAYING || !state.started) return false;
  if (action.gameId !== state.gameId) return false;
  if (action.turnNumber !== state.turnNumber) return false;
  return state.awaitingNext === requireAwaitingNext;
}

function updatePlayer(
  players: Player[],
  playerId: string,
  change: (player: Player) => Partial<Player>,
): Player[] {
  return players.map((player) => (player.id === playerId ? { ...player, ...change(player) } : player));
}

function startGame({ gameId, players, startingWord, targetWord, minimumSteps }: StartGamePayload): GameState {
  return {
    ...initialGameState,
    gameId,
    status: GAME_STATUS.PLAYING,
    started: false,
    players: players.map((player) => ({ ...player })),
    currentPlayerIndex: 0,
    turnNumber: 1,
    awaitingNext: false,
    turnStartedAt: null,
    startedAt: null,
    wordLength: startingWord.length,
    startingWord,
    targetWord,
    minimumSteps,
    currentWord: startingWord,
    usedWords: new Set([startingWord]),
  };
}

/** Starts play for a game that was set up but not yet begun. Turns and the clock start here. */
function beginGame(state: GameState, { gameId, now }: BeginGamePayload): GameState {
  if (state.status !== GAME_STATUS.PLAYING || state.started || gameId !== state.gameId) return state;
  return { ...state, started: true, turnStartedAt: now, startedAt: now };
}

function submitMove(state: GameState, action: SubmitMovePayload): GameState {
  const { playerId, word, now } = action;
  if (!isActionCurrent(state, action, false)) {
    return state;
  }
  const current = getCurrentPlayer(state);
  if (!current || current.id !== playerId) return state;

  const transformation = checkTransformation(state.currentWord, word);
  if (!transformation.valid) return state;

  const isRepeat = state.usedWords.has(word);
  const scored = scoreWordMove({ isRepeat, pointsPool: state.pointsPool });
  const elapsed = now - (state.turnStartedAt ?? now);
  const reachedTarget = word === state.targetWord;
  const usedWords = new Set(state.usedWords);
  usedWords.add(word);

  return {
    ...state,
    players: updatePlayer(state.players, playerId, (player) => ({
      score: player.score + scored.points,
      moves: player.moves + 1,
      timeMs: player.timeMs + elapsed,
    })),
    usedWords,
    pointsPool: scored.pointsPool,
    currentWord: word,
    awaitingNext: !reachedTarget,
    status: reachedTarget ? GAME_STATUS.FINISHED : GAME_STATUS.PLAYING,
    endedAt: reachedTarget ? now : null,
    wordHistory: [
      ...state.wordHistory,
      { turnNumber: state.turnNumber, playerId, word, isRepeat, points: scored.points },
    ],
    lastResult: {
      type: 'move',
      turnNumber: state.turnNumber,
      playerId,
      word,
      isRepeat,
      points: scored.points,
      collectedPool: scored.collectedPool,
      poolChange: scored.poolChange,
      reachedTarget,
    },
  };
}

function skipTurn(state: GameState, action: SkipTurnPayload): GameState {
  const { playerId, now } = action;
  if (!isActionCurrent(state, action, false)) {
    return state;
  }
  const current = getCurrentPlayer(state);
  if (!current || current.id !== playerId) return state;

  const scored = scoreSkip(state.pointsPool);
  const elapsed = now - (state.turnStartedAt ?? now);
  return {
    ...state,
    players: updatePlayer(state.players, playerId, (player) => ({
      skips: player.skips + 1,
      timeMs: player.timeMs + elapsed,
    })),
    pointsPool: scored.pointsPool,
    awaitingNext: true,
    lastResult: {
      type: 'skip',
      turnNumber: state.turnNumber,
      playerId,
      word: null,
      isRepeat: false,
      points: 0,
      collectedPool: 0,
      poolChange: 0,
      reachedTarget: false,
    },
  };
}

function nextPlayer(state: GameState, action: NextPlayerPayload): GameState {
  const { now } = action;
  if (!isActionCurrent(state, action, true)) {
    return state;
  }
  return {
    ...state,
    currentPlayerIndex: (state.currentPlayerIndex + 1) % state.players.length,
    turnNumber: state.turnNumber + 1,
    awaitingNext: false,
    turnStartedAt: now,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case ACTIONS.START_GAME:
      return startGame(action.payload);
    case ACTIONS.BEGIN_GAME:
      return beginGame(state, action.payload);
    case ACTIONS.SUBMIT_MOVE:
      return submitMove(state, action.payload);
    case ACTIONS.SKIP_TURN:
      return skipTurn(state, action.payload);
    case ACTIONS.NEXT_PLAYER:
      return nextPlayer(state, action.payload);
    case ACTIONS.RESET:
      return initialGameState;
    default:
      return state;
  }
}

/**
 * Ranks players by score, highest first. Players with equal scores share a rank.
 * Ties are ordered by name for a stable display.
 */
export function rankPlayers(players: Player[]): RankedPlayer[] {
  const sorted = [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  let rank = 0;
  let previousScore: number | null = null;
  return sorted.map((player, index) => {
    if (player.score !== previousScore) {
      rank = index + 1;
      previousScore = player.score;
    }
    return { ...player, rank, tied: false };
  }).map((ranked, _, all) => ({
    ...ranked,
    tied: all.filter((other) => other.rank === ranked.rank).length > 1,
  }));
}
