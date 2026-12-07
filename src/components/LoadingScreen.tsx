import type { DictionaryError } from '../services/dictionaryService.js';

interface LoadingScreenProps {
  status: 'idle' | 'loading' | 'error';
  error: DictionaryError | null;
  onRetry: () => void;
}

export default function LoadingScreen({ status, error, onRetry }: LoadingScreenProps) {
  if (status === 'error') {
    return (
      <main className="screen screen--centered">
        <h1>Word2Word</h1>
        <p role="alert">
          The word list could not be loaded{error?.message ? `: ${error.message}` : '.'}
        </p>
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="screen screen--centered" aria-busy="true">
      <h1>Word2Word</h1>
      <p role="status">Loading the word list…</p>
    </main>
  );
}
