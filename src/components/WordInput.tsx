import { useState } from 'react';
import type { FormEvent } from 'react';
import type { MoveResult } from '../game/wordValidation.js';

interface WordInputProps {
  currentWord: string;
  onSubmit: (word: string) => MoveResult;
}

export default function WordInput({ currentWord, onSubmit }: WordInputProps) {
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onSubmit(value);
    if (result.valid) {
      setValue('');
      setMessage('');
    } else {
      setMessage(result.message);
    }
  };

  return (
    <form className="word-input" onSubmit={handleSubmit}>
      <label htmlFor="word-input">
        Change <strong className="word">{currentWord}</strong> by one letter
      </label>
      <div className="inline-form word-input-inputs">
        <input
          id="word-input"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={currentWord.length}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby="word-input-feedback"
        />
        <button type="submit" className="button button--primary">
          Submit word
        </button>
        <button type="button" className="button" onClick={() => { setValue(''); setMessage(''); }}>
          Clear
        </button>
      </div>
      <p id="word-input-feedback" role="alert" className="feedback">
        {message}
      </p>
    </form>
  );
}
