import type { Player, WordMove } from '../types.js';

interface WordHistoryProps {
  history: WordMove[];
  players: Player[];
  startingWord?: string;
}

export default function WordHistory({ history, players, startingWord }: WordHistoryProps) {
  const nameById = new Map(players.map((player) => [player.id, player.name]));

  if (history.length === 0) {
    return (
      <section aria-labelledby="history-heading">
        <h2 id="history-heading">Word history</h2>
        <p>No words yet.</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="history-heading">
      <h2 id="history-heading">Word history</h2>
      <ol className="history-list">
        {startingWord && (
          <li key="starting-word">
            <span className="history-word word">{startingWord}</span> (starting word)
          </li>
        )}
        {history.map((move) => (
          <li key={`${move.turnNumber}-${move.word}`}>
            <span className="history-word word">{move.word}</span> by {nameById.get(move.playerId)}
            {' — '}
            {move.isRepeat ? 'repeat' : 'new'}, +{move.points} {move.points === 1 ? 'point' : 'points'}
          </li>
        ))}
      </ol>
    </section>
  );
}
