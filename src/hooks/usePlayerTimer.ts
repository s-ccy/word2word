import { useEffect, useState } from 'react';

/** Elapsed milliseconds since turnStartedAt, refreshed for display only. Game timing uses the reducer. */
export function usePlayerTimer(turnStartedAt: number | null, active: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return undefined;
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [active, turnStartedAt]);

  return active && turnStartedAt != null ? Math.max(0, now - turnStartedAt) : 0;
}
