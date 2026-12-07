import { MAX_TOTAL_PLAYERS } from '../game/players.js';

interface HelpPageProps {
  onBack: () => void;
}

export default function HelpPage({ onBack }: HelpPageProps) {
  return (
    <main className="screen">
      <h1>How to play Word2Word</h1>
      <h2>Goal of the Game</h2>
      <p>The objective is to transform the starting word into the target word by changing one letter at a time, while competing against other players to accumulate the highest score.</p>
      <p>Each game starts with a word and a target word of the same length. Reach the target to end the game. Players take turns making moves, and the game continues until the target word is reached or no valid moves remain.</p>
      <h2>On your turn:</h2>
      <ul className="help-list">
        <li>Change the current word by exactly one letter. The new word must be in the dictionary.</li>
        <li>The starting word counts as already used. Any word already used in the game is a repeat.</li>
        <li>A new word scores 3 points plus everything in the points pool, then empties the pool.</li>
        <li>A repeated word scores 1 point and adds 1 point to the pool.</li>
        <li>Skipping scores nothing and adds 2 points to the pool.</li>
        <li>Reaching the target scores like any other move and ends the game. Players are ranked by score.</li>
      </ul>
      <p>Up to {MAX_TOTAL_PLAYERS} players, with at least one human. Computer players choose their own moves.</p>
      <div className="button-row">
        <button type="button" className="button" onClick={onBack}>
          Back
        </button>
      </div>
    </main>
  );
}
