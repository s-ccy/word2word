import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  MAX_NAME_LENGTH,
  MAX_TOTAL_PLAYERS,
  createComputerEntry,
  createHumanEntry,
  validatePlayerName,
  validateRoster,
} from '../game/players.js';
import type { OrderMode, RosterEntry } from '../types.js';

interface PlayerSetupProps {
  initialRoster: RosterEntry[];
  initialOrderMode: OrderMode;
  onContinue: (result: { roster: RosterEntry[]; orderMode: OrderMode }) => void;
  onBack: () => void;
}

export default function PlayerSetup({ initialRoster, initialOrderMode, onContinue, onBack }: PlayerSetupProps) {
  const [roster, setRoster] = useState<RosterEntry[]>(initialRoster);
  const [orderMode, setOrderMode] = useState<OrderMode>(initialOrderMode);
  const [newName, setNewName] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const isFull = roster.length >= MAX_TOTAL_PLAYERS;

  const addHuman = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const check = validatePlayerName(newName);
    if (!check.valid) {
      setErrors([check.message]);
      return;
    }
    if (isFull) return;
    setRoster([...roster, createHumanEntry(check.value)]);
    setNewName('');
    setErrors([]);
  };

  const addComputer = () => {
    if (isFull) return;
    setRoster([...roster, createComputerEntry()]);
    setErrors([]);
  };

  const removeEntry = (id: string) => {
    setRoster(roster.filter((entry) => entry.id !== id));
  };

  const renameHuman = (id: string, name: string) => {
    setRoster(roster.map((entry) => (entry.id === id && entry.type === 'human' ? { ...entry, name } : entry)));
  };

  const moveEntry = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= roster.length) return;
    const next = [...roster];
    [next[index], next[target]] = [next[target], next[index]];
    setRoster(next);
  };

  const handleContinue = () => {
    const validation = validateRoster(roster);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    onContinue({ roster, orderMode });
  };

  let computerCount = 0;
  const entries = roster.map((entry, index) => {
    const isHuman = entry.type === 'human';
    if (!isHuman) computerCount += 1;
    return { entry, index, label: isHuman ? null : `Computer ${computerCount}` };
  });

  return (
    <main className="screen">
      <h1>Players</h1>
      <p>Add at least one human player and up to {MAX_TOTAL_PLAYERS} players in total.</p>

      <form className="inline-form" onSubmit={addHuman}>
        <label htmlFor="new-player-name">New player name</label>
        <input
          id="new-player-name"
          type="text"
          value={newName}
          maxLength={MAX_NAME_LENGTH}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setNewName(event.target.value)}
          disabled={isFull}
        />
        <button type="submit" className="button" disabled={isFull}>
          Add human
        </button>
        <button type="button" className="button" onClick={addComputer} disabled={isFull}>
          Add computer
        </button>
      </form>

      <h2>Joined players</h2>
      <ol className="roster-list" aria-label="Players in turn order">
        {entries.map(({ entry, index, label }) => (
          <li key={entry.id} className="roster-item">
            {entry.type === 'human' ? (
              <>
                <label htmlFor={`name-${entry.id}`} className="visually-hidden">
                  Name for player {index + 1}
                </label>
                <input
                  id={`name-${entry.id}`}
                  type="text"
                  value={entry.name}
                  maxLength={MAX_NAME_LENGTH}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => renameHuman(entry.id, event.target.value)}
                />
              </>
            ) : (
              <span className="roster-computer">{label}</span>
            )}
            <span className="roster-actions">
              {orderMode === 'custom' && (
                <>
                  <button
                    type="button"
                    className="button button--small"
                    onClick={() => moveEntry(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${entry.type === 'human' ? entry.name || 'player' : label} up`}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="button button--small"
                    onClick={() => moveEntry(index, 1)}
                    disabled={index === roster.length - 1}
                    aria-label={`Move ${entry.type === 'human' ? entry.name || 'player' : label} down`}
                  >
                    Down
                  </button>
                </>
              )}
              <button
                type="button"
                className="button button--small"
                onClick={() => removeEntry(entry.id)}
                aria-label={`Remove ${entry.type === 'human' ? entry.name || 'player' : label}`}
              >
                Remove
              </button>
            </span>
          </li>
        ))}
      </ol>

      <fieldset className="field-group">
        <legend>Turn order</legend>
        <label>
          <input
            type="radio"
            name="order-mode"
            value="random"
            checked={orderMode === 'random'}
            onChange={() => setOrderMode('random')}
          />{' '}
          Random (shuffled when the game starts)
        </label>
        <label>
          <input
            type="radio"
            name="order-mode"
            value="custom"
            checked={orderMode === 'custom'}
            onChange={() => setOrderMode('custom')}
          />{' '}
          Custom (follows the list above)
        </label>
      </fieldset>

      {errors.length > 0 && (
        <ul className="error-list" role="alert">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <div className="button-row">
        <button type="button" className="button" onClick={onBack}>
          Back
        </button>
        <button type="button" className="button button--primary" onClick={handleContinue}>
          Continue
        </button>
      </div>
    </main>
  );
}
