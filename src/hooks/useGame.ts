import { useCallback, useEffect, useReducer, useRef } from 'react';
import { ACTIONS, GAME_STATUS, gameReducer, getCurrentPlayer, initialGameState } from '../game/gameReducer.js';
import { buildGamePlayers, createId, orderRoster } from '../game/players.js';
import { effectiveMinSteps, generateWordPair } from '../game/wordPairGenerator.js';
import { validateMove } from '../game/wordValidation.js';
import type { MoveResult } from '../game/wordValidation.js';
import { getWordsByLength, isValidWord } from '../services/dictionaryService.js';
import { playSound, unlockAudio } from '../services/audioService.js';
import type { ToneName } from '../services/audioService.js';
import { getDistancesToTarget, getWordGraph } from '../services/pathfindingService.js';
import { chooseComputerMove } from '../services/computerPlayerService.js';
import { THINKING_DELAYS } from '../services/storageService.js';
import type { OrderMode, RosterEntry, ThinkingDelayKey } from '../types.js';

interface StartGameOptions {
  roster: RosterEntry[];
  orderMode: OrderMode;
  wordLength: number;
  thinkingDelay: ThinkingDelayKey;
  minSteps: number;
}

function soundForMove({ word, isRepeat, targetWord }: { word: string; isRepeat: boolean; targetWord: string }): ToneName {
  if (word === targetWord) return 'finish';
  return isRepeat ? 'repeat' : 'move';
}

export function useGame({ soundEnabled }: { soundEnabled: boolean }) {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const soundOptions = { enabled: soundEnabled };
  const thinkingDelayRef = useRef<ThinkingDelayKey>('normal');

  const startGame = useCallback(({ roster, orderMode, wordLength, thinkingDelay, minSteps }: StartGameOptions) => {
    unlockAudio();
    const pair = generateWordPair({
      words: getWordsByLength(wordLength),
      graph: getWordGraph(wordLength),
      minSteps: effectiveMinSteps(wordLength, minSteps),
    });
    const players = buildGamePlayers(roster, orderRoster(roster, orderMode));
    thinkingDelayRef.current = thinkingDelay;
    dispatch({
      type: ACTIONS.START_GAME,
      payload: {
        gameId: createId(),
        players,
        startingWord: pair.startingWord,
        targetWord: pair.targetWord,
        minimumSteps: pair.minimumSteps,
      },
    });
  }, []);

  const beginGame = useCallback(() => {
    if (state.status !== GAME_STATUS.PLAYING || state.started) return;
    dispatch({ type: ACTIONS.BEGIN_GAME, payload: { gameId: state.gameId ?? '', now: Date.now() } });
  }, [state.status, state.started, state.gameId]);

  const submitWord = useCallback((rawWord: string): MoveResult => {
    const player = getCurrentPlayer(state);
    if (!state.started || state.status !== GAME_STATUS.PLAYING || state.awaitingNext || player?.type !== 'human') {
      return { valid: false, reason: 'NOT_YOUR_TURN', message: 'It is not your turn.' };
    }
    const result = validateMove({ currentWord: state.currentWord, proposedWord: rawWord, isInDictionary: isValidWord });
    if (!result.valid) {
      playSound('error', soundOptions);
      return result;
    }
    dispatch({
      type: ACTIONS.SUBMIT_MOVE,
      payload: {
        gameId: state.gameId,
        turnNumber: state.turnNumber,
        playerId: player.id,
        word: result.word,
        now: Date.now(),
      },
    });
    playSound(soundForMove({ word: result.word, isRepeat: state.usedWords.has(result.word), targetWord: state.targetWord }), soundOptions);
    return result;
  }, [state, soundEnabled]);

  const skipTurn = useCallback(() => {
    const player = getCurrentPlayer(state);
    if (!state.started || state.status !== GAME_STATUS.PLAYING || state.awaitingNext || !player) return;
    dispatch({
      type: ACTIONS.SKIP_TURN,
      payload: { gameId: state.gameId, turnNumber: state.turnNumber, playerId: player.id, now: Date.now() },
    });
    playSound('skip', soundOptions);
  }, [state, soundEnabled]);

  const nextPlayer = useCallback(() => {
    dispatch({
      type: ACTIONS.NEXT_PLAYER,
      payload: { gameId: state.gameId, turnNumber: state.turnNumber, now: Date.now() },
    });
  }, [state.gameId, state.turnNumber]);

  const resetGame = useCallback(() => {
    dispatch({ type: ACTIONS.RESET });
  }, []);

  const currentPlayer = getCurrentPlayer(state);
  const isComputerTurn = state.started && state.status === GAME_STATUS.PLAYING && !state.awaitingNext && currentPlayer?.type === 'computer';

  // Keyed on gameId and turnNumber so the computer's timer starts once per turn.
  useEffect(() => {
    const { gameId, turnNumber, currentWord, targetWord, wordLength, usedWords, pointsPool } = state;
    const computerId = currentPlayer?.id;
    if (!isComputerTurn || gameId === null || computerId === undefined) return undefined;
    const { minMs, maxMs } = THINKING_DELAYS[thinkingDelayRef.current];
    const delay = minMs + Math.random() * (maxMs - minMs);
    const timer = setTimeout(() => {
      const graph = getWordGraph(wordLength);
      const decision = chooseComputerMove({
        graph,
        currentWord,
        targetWord,
        distancesToTarget: getDistancesToTarget(graph, targetWord),
        usedWords,
        pointsPool,
      });
      const base = { gameId, turnNumber, playerId: computerId, now: Date.now() };
      if (decision.type === 'move') {
        dispatch({ type: ACTIONS.SUBMIT_MOVE, payload: { ...base, word: decision.word } });
        playSound(soundForMove({ word: decision.word, isRepeat: decision.isRepeat, targetWord }), soundOptions);
      } else {
        dispatch({ type: ACTIONS.SKIP_TURN, payload: base });
        playSound('skip', soundOptions);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [isComputerTurn, state.gameId, state.turnNumber]);

  return {
    state,
    currentPlayer,
    isComputerTurn,
    startGame,
    beginGame,
    submitWord,
    skipTurn,
    nextPlayer,
    resetGame,
  };
}
