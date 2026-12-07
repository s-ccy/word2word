interface MainMenuProps {
  onStart: () => void;
  onOptions: () => void;
  onHelp: () => void;
}

export default function MainMenu({ onStart, onOptions, onHelp }: MainMenuProps) {
  return (
    <main className="screen screen--centered main-menu">
      <h1>Word2Word</h1>
      <h2>Game Designer: Samuel Chan</h2>
      <p className="intro">How clever are you with English words? 
      Try to outsmart your opponents! <br />Compete against others to see who can reach the target word. 
      Change one letter at a time to reach the target word before your opponents do.</p>
      <div className="menu-actions">
        <button type="button" className="button button--primary" onClick={onStart}>
          Start game
        </button>
        <button type="button" className="button" onClick={onOptions}>
          Options
        </button>
        <button type="button" className="button" onClick={onHelp}>
          How to play
        </button>
      </div>
    </main>
  );
}
