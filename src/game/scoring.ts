export const NEW_WORD_POINTS = 3;
export const REPEAT_WORD_POINTS = 1;
export const REPEAT_POOL_INCREMENT = 1;
export const SKIP_POOL_INCREMENT = 2;

export interface ScoreOutcome {
  points: number;
  collectedPool: number;
  pointsPool: number;
  poolChange: number;
}

/**
 * Scores a successful word move against the shared points pool.
 *  - New word: 3 points plus the whole pool, which then resets to 0.
 *  - Repeated word: 1 point, and the pool grows by 1.
 */
export function scoreWordMove({ isRepeat, pointsPool }: { isRepeat: boolean; pointsPool: number }): ScoreOutcome {
  if (isRepeat) {
    return {
      points: REPEAT_WORD_POINTS,
      collectedPool: 0,
      pointsPool: pointsPool + REPEAT_POOL_INCREMENT,
      poolChange: REPEAT_POOL_INCREMENT,
    };
  }
  return {
    points: NEW_WORD_POINTS + pointsPool,
    collectedPool: pointsPool,
    pointsPool: 0,
    poolChange: -pointsPool,
  };
}

/** Skipping awards nothing and adds 2 points to the pool. */
export function scoreSkip(pointsPool: number): ScoreOutcome {
  return {
    points: 0,
    collectedPool: 0,
    pointsPool: pointsPool + SKIP_POOL_INCREMENT,
    poolChange: SKIP_POOL_INCREMENT,
  };
}
