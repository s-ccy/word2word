import { THINKING_DELAYS } from '../services/storageService.js';
import type { ThinkingDelay } from '../services/storageService.js';
import { DICTIONARIES } from '../services/dictionaryCatalog.js';
import type { Settings, ThinkingDelayKey } from '../types.js';

interface GameOptionsProps {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onBack: () => void;
}

export default function GameOptions({ settings, onChange, onBack }: GameOptionsProps) {
  return (
    <main className="screen">
      <h1>Options</h1>

      <fieldset className="field-group">
        <legend>Sound</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(event) => onChange({ soundEnabled: event.target.checked })}
          />{' '}
          Play sound effects
        </label>
      </fieldset>

      <fieldset className="field-group">
        <legend>Minimum steps</legend>
        <label>
          Minimum number of steps required for a valid word pair
          <br />
          <input
            type="number"
            min="1"
            value={settings.minSteps}
            onChange={(event) => {
              const steps = Number.parseInt(event.target.value, 10);
              if (Number.isInteger(steps) && steps >= 1) onChange({ minSteps: steps });
            }}
          />{' '}
        </label>
      </fieldset>

      <fieldset className="field-group">
        <legend>Dictionary</legend>
        {DICTIONARIES.map((option) => (
          <label key={option.key}>
            <input
              type="radio"
              name="dictionary"
              value={option.key}
              checked={settings.dictionary === option.key}
              onChange={() => onChange({ dictionary: option.key })}
            />{' '}
            {option.label} – {option.description}
          </label>
        ))}
      </fieldset>

      <fieldset className="field-group">
        <legend>Computer thinking delay</legend>
        {(Object.entries(THINKING_DELAYS) as [ThinkingDelayKey, ThinkingDelay][]).map(([key, option]) => (
          <label key={key}>
            <input
              type="radio"
              name="thinking-delay"
              value={key}
              checked={settings.thinkingDelay === key}
              onChange={() => onChange({ thinkingDelay: key })}
            />{' '}
            {option.label}
            {option.maxMs > 0 ? ` (${option.minMs}–${option.maxMs} ms)` : ''}
          </label>
        ))}
      </fieldset>

      <div className="button-row">
        <button type="button" className="button" onClick={onBack}>
          Back
        </button>
      </div>
    </main>
  );
}
