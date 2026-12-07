interface TurnControlsProps {
  canSkip: boolean;
  showNext: boolean;
  onSkip: () => void;
  onNext: () => void;
}

export default function TurnControls({ canSkip, showNext, onSkip, onNext }: TurnControlsProps) {
  return (
    <div className="button-row">
      {canSkip && (
        <button type="button" className="button button--warning" onClick={onSkip}>
          Skip turn
        </button>
      )}
      {showNext && (
        <button type="button" className="button button--primary" onClick={onNext}>
          Next player
        </button>
      )}
    </div>
  );
}
