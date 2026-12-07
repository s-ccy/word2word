import { useMemo } from 'react';
import { MAX_WORD_LENGTH, MIN_WORD_LENGTH, getWordsByLength } from '../services/dictionaryService.js';

interface WordLengthSelectionProps {
  onSelect: (length: number) => void;
  onBack: () => void;
  error?: string;
}

export default function WordLengthSelection({ onSelect, onBack, error }: WordLengthSelectionProps) {
  const options = useMemo(() => {
    const list: { length: number; count: number }[] = [];
    for (let length = MIN_WORD_LENGTH; length <= MAX_WORD_LENGTH; length += 1) {
      list.push({ length, count: getWordsByLength(length).length });
    }
    return list;
  }, []);

  return (
    <main className="screen">
      <h1>Choose word length</h1>
      <p>Every word in a game has this many letters.</p>
      <div className="length-grid">
        {options.map(({ length, count }) => (
          <button
            key={length}
            type="button"
            className="button length-button"
            onClick={() => onSelect(length)}
            disabled={count < 2}
            aria-label={`${length} letters, ${count.toLocaleString()} words`}
          >
            <span className="length-button__number">{length}</span>
            <span className="length-button__count">{count.toLocaleString()} words</span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="error-list">{error}</p>}
      <div className="button-row">
        <button type="button" className="button" onClick={onBack}>
          Back
        </button>
      </div>
    </main>
  );
}
