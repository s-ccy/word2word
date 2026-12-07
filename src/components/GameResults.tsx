import { useMemo } from 'react';
import { formatDuration } from '../game/formatDuration.js';
import { rankPlayers } from '../game/gameReducer.js';
import { getWordGraph } from '../services/pathfindingService.js';
import type { GameState } from '../types.js';
import WordHistory from './WordHistory.js';
import { onlineDictionaryLink } from '../services/dictionaryService.js';

interface GameResultsProps {
  state: GameState;
  onPlayAgain: () => void;
  onChangeLength: () => void;
  onMainMenu: () => void;
}

export default function GameResults({ state, onPlayAgain, onChangeLength, onMainMenu }: GameResultsProps) {
  const ranked = rankPlayers(state.players);
  const suggestedPath = useMemo(
    () => getWordGraph(state.wordLength).findShortestPath(state.startingWord, state.targetWord),
    [state.wordLength, state.startingWord, state.targetWord],
  );
  const winners = ranked.filter((player) => player.rank === 1);
  const reachedBy = state.players.find((player) => player.id === state.lastResult?.playerId);
  const totalMs = (state.endedAt ?? Date.now()) - (state.startedAt ?? Date.now());

  const winnerText =
    winners.length === 1
      ? `Winner: ${winners[0].name}`
      : `Tie for first: ${winners.map((player) => player.name).join(', ')}`;

  return (
    <main className="screen">
      <h1>Game over</h1>
      <p>
        Starting from <strong className="word">{state.startingWord}</strong>, {reachedBy?.name} reached the target <strong className="word">{state.targetWord}</strong>.
      </p>
      <p className="results-winner">{winnerText}</p>
      <p>Total game time: {formatDuration(totalMs)}</p>

      <table className="scoreboard">
        <caption>Final ranking</caption>
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Player</th>
            <th scope="col" className="score-cell">Score</th>
            <th scope="col" className="moves-cell">Moves</th>
            <th scope="col" className="skips-cell">Skips</th>
            <th scope="col" className="time-cell">Time</th>
          </tr>
        </thead>
        <tbody>
          {ranked.map((player) => (
            <tr key={player.id} className={player.rank === 1 ? 'is-current' : ''}>
              <td>
                {player.rank}
                {player.tied ? ' (tied)' : ''}
              </td>
              <th scope="row">
                {player.name}
                {player.type === 'computer' ? ' (computer)' : ''}
              </th>
              <td className="score-cell"><span className="cell-label">Score:</span>{player.score}</td>
              <td className="moves-cell"><span className="cell-label">Moves:</span>{player.moves}</td>
              <td className="skips-cell"><span className="cell-label">Skips:</span>{player.skips}</td>
              <td className="time-cell"><span className="cell-label">Time:</span>{formatDuration(player.timeMs)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <WordHistory history={state.wordHistory} players={state.players} startingWord={state.startingWord} />

      {suggestedPath && (
        <section aria-labelledby="suggested-path-heading">
          <h2 id="suggested-path-heading">Suggested path</h2>
          <p>
            {suggestedPath.length - 1} {suggestedPath.length - 1 === 1 ? 'step' : 'steps'}, the minimum possible.
          </p>
          <ol className="history-list">
            {suggestedPath.map((word, index) => (
              <li key={`${index}-${word}`}>
                <span className="history-word word">
                  <a href={onlineDictionaryLink(word)} target="_blank" rel="noopener noreferrer">
                    {word}
                  </a>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="button-row">
        <button type="button" className="button button--primary" onClick={onPlayAgain}>
          Play again
        </button>
        <button type="button" className="button" onClick={onChangeLength}>
          Choose length
        </button>
        <button type="button" className="button" onClick={onMainMenu}>
          Main menu
        </button>
      </div>
    </main>
  );
}
