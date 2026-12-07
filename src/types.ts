import type { DictionaryKey } from './services/dictionaryCatalog.js';

export type PlayerType = 'human' | 'computer';
export type OrderMode = 'random' | 'custom';
export type ThinkingDelayKey = 'off' | 'fast' | 'normal';
export type GameStatus = 'idle' | 'playing' | 'finished';

export interface HumanEntry {
  id: string;
  type: 'human';
  name: string;
}

export interface ComputerEntry {
  id: string;
  type: 'computer';
}

/** A participant in the lobby. The roster order is the turn order in custom mode. */
export type RosterEntry = HumanEntry | ComputerEntry;

export interface Player {
  id: string;
  name: string;
  type: PlayerType;
  score: number;
  moves: number;
  skips: number;
  timeMs: number;
}

export interface RankedPlayer extends Player {
  rank: number;
  tied: boolean;
}

export interface WordMove {
  turnNumber: number;
  playerId: string;
  word: string;
  isRepeat: boolean;
  points: number;
}

export interface LastResult {
  type: 'move' | 'skip';
  turnNumber: number;
  playerId: string;
  word: string | null;
  isRepeat: boolean;
  points: number;
  collectedPool: number;
  poolChange: number;
  reachedTarget: boolean;
}

export interface GameState {
  gameId: string | null;
  status: GameStatus;
  started: boolean;
  players: Player[];
  currentPlayerIndex: number;
  turnNumber: number;
  awaitingNext: boolean;
  turnStartedAt: number | null;
  startedAt: number | null;
  endedAt: number | null;
  wordLength: number;
  startingWord: string;
  targetWord: string;
  minimumSteps: number;
  currentWord: string;
  usedWords: Set<string>;
  pointsPool: number;
  wordHistory: WordMove[];
  lastResult: LastResult | null;
}

export interface Settings {
  roster: RosterEntry[];
  orderMode: OrderMode;
  soundEnabled: boolean;
  minSteps: number;
  thinkingDelay: ThinkingDelayKey;
  dictionary: DictionaryKey;
}
