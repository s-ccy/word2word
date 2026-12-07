import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { usePlayerTimer } from '../hooks/usePlayerTimer.js';
import { GAME_STATUS } from '../game/gameReducer.js';
import type { MoveResult } from '../game/wordValidation.js';
import type { GameState, Player } from '../types.js';
import Scoreboard from './Scoreboard.js';
import TurnControls from './TurnControls.js';
import WordHistory from './WordHistory.js';
import WordInput from './WordInput.js';

interface GameBoardProps {
  state: GameState;
  currentPlayer: Player | null;
  onBegin: () => void;
  onSubmit: (word: string) => MoveResult;
  onSkip: () => void;
  onNext: () => void;
  onQuit: () => void;
}

export default function GameBoard({ state, currentPlayer, onBegin, onSubmit, onSkip, onNext, onQuit }: GameBoardProps) {
  const boardRef = useRef<HTMLElement>(null);
  const isTurnActive = state.started && state.status === GAME_STATUS.PLAYING && !state.awaitingNext;
  const shownPlayer = state.started ? currentPlayer : null;
  const liveElapsedMs = usePlayerTimer(state.turnStartedAt, isTurnActive);
  const lastResult = state.lastResult;
  const lastPlayerName = state.players.find((player) => player.id === lastResult?.playerId)?.name;

  useEffect(() => {
    if (state.status === GAME_STATUS.PLAYING && state.awaitingNext && lastResult?.type === 'move') {
      const nextButton = Array.from(boardRef.current?.querySelectorAll('button') ?? [])
        .find((button) => /next/i.test(button.getAttribute('aria-label') || button.textContent || ''));
      nextButton?.focus();
    }
  }, [state.status, state.awaitingNext, state.turnNumber, lastResult?.type]);

  useEffect(() => {
    if (isTurnActive && currentPlayer?.type === 'human') {
      boardRef.current?.querySelector<HTMLElement>('input:not([type]), input[type="text"], textarea, [role="textbox"]')?.focus();
    }
  }, [isTurnActive, currentPlayer?.type, state.turnNumber]);

  let previousMoveText: ReactNode = state.started ? 'The game has started.' : 'The game has not started yet.';
  if (lastResult?.type === 'move') {
    previousMoveText = <>{lastPlayerName} played <strong className="word">{lastResult.word}</strong>, {lastResult.isRepeat ? 'a repeat' : 'a new word'} for {lastResult.points} {lastResult.points === 1 ? 'point' : 'points'}.</>;
  } else if (lastResult?.type === 'skip') {
    previousMoveText = `${lastPlayerName} skipped their turn.`;
  }

  return (
    <main ref={boardRef} className="screen game-board">
      <header className="game-header">
        <h1>Word2Word</h1>
        <button type="button" className="button button--small" onClick={onQuit}>
          Quit to menu
        </button>
      </header>

      <section className="status-panel" aria-labelledby="current-word-heading">
        <p className="game-target">
          Start: <strong className="starting-word word">{state.startingWord}</strong> · Minimum steps:{' '}
          {state.minimumSteps}
        </p>
        <div className="current-main-status">
          <div className="current-word-container">
            <h2 id="current-word-heading">Current word</h2>
            <p className="current-word word">{state.currentWord}</p>
          </div>
          <div className="target-word-container">
            <h2 id="target-word-heading">Target word</h2>
            <p className="target-word word">{state.targetWord}</p>
          </div>
          <div className="points-pool-container">
            <h2 id="points-pool-heading">Points pool</h2>
            <p className="points-pool">{state.pointsPool}</p>
          </div>
        </div>
        {state.started ? (
          <>
            <h2 id="turn-heading">Current turn</h2>
            <p className="turn-status" aria-live="polite">
              <strong>{shownPlayer?.name}</strong>{state.awaitingNext ? ' (finished)' : ''}
            </p>
            <p className="previous-move" aria-live="polite">Last turn: {previousMoveText}</p>
          </>
        ) : null}
      </section>

      {!state.started && (
        <div className="start-game">
          <button type="button" className="button button--primary" onClick={onBegin} autoFocus>
            Start game
          </button>
        </div>
      )}

      {isTurnActive && currentPlayer?.type === 'human' && (
        <WordInput key={state.turnNumber} currentWord={state.currentWord} onSubmit={onSubmit} />
      )}

      <TurnControls
        canSkip={isTurnActive && currentPlayer?.type === 'human'}
        showNext={state.status === GAME_STATUS.PLAYING && state.awaitingNext}
        onSkip={onSkip}
        onNext={onNext}
      />

      <Scoreboard players={state.players} currentPlayerId={shownPlayer?.id} liveElapsedMs={liveElapsedMs} />

      <WordHistory history={state.wordHistory} players={state.players} />
    </main>
  );
}
