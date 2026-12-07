import { formatDuration } from '../game/formatDuration.js';
import type { Player } from '../types.js';

interface ScoreboardProps {
  players: Player[];
  currentPlayerId?: string;
  liveElapsedMs: number;
}

export default function Scoreboard({ players, currentPlayerId, liveElapsedMs }: ScoreboardProps) {
  return (
    <table className="scoreboard">
      <caption>Scoreboard</caption>
      <thead>
        <tr>
          <th scope="col">Player</th>
          <th scope="col" className="score-cell">Score</th>
          <th scope="col" className="moves-cell">Moves</th>
          <th scope="col" className="skips-cell">Skips</th>
          <th scope="col" className="time-cell">Time</th>
        </tr>
      </thead>
      <tbody>
        {players.map((player) => {
          const isCurrent = player.id === currentPlayerId;
          const timeMs = player.timeMs + (isCurrent ? liveElapsedMs : 0);
          return (
            <tr key={player.id} aria-current={isCurrent ? 'true' : undefined} className={isCurrent ? 'is-current' : undefined}>
              <th scope="row">
                {player.name}
                {player.type === 'computer' ? ' (computer)' : ''}
              </th>
              <td className="score-cell"><span className="cell-label">Score:</span>{player.score}</td>
              <td className="moves-cell"><span className="cell-label">Moves:</span>{player.moves}</td>
              <td className="skips-cell"><span className="cell-label">Skips:</span>{player.skips}</td>
              <td className="time-cell"><span className="cell-label">Time:</span>{formatDuration(timeMs)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
