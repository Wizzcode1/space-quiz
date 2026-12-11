export type ErrorDirection = 'too_far' | 'too_close' | 'exact';

export const MAX_ROUND_SCORE = 1000;

export interface ScoringResult {
  score: number;
  logError: number;
  errorMultiplier: number;
  direction: ErrorDirection;
  errorDescription: string;
}

function assertValidDistance(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be finite and greater than zero`);
  }
}

export function calculateLogError(guessKm: number, targetKm: number): number {
  assertValidDistance(guessKm, 'guessKm');
  assertValidDistance(targetKm, 'targetKm');

  return Math.abs(Math.log10(guessKm) - Math.log10(targetKm));
}

export function calculateScore(guessKm: number, targetKm: number): number {
  const logError = calculateLogError(guessKm, targetKm);
  return Math.round(Math.min(1000, Math.max(0, 1000 * Math.pow(10, -logError))));
}

export function calculateErrorMultiplier(guessKm: number, targetKm: number): number {
  assertValidDistance(guessKm, 'guessKm');
  assertValidDistance(targetKm, 'targetKm');

  if (guessKm >= targetKm) {
    return guessKm / targetKm;
  }

  return targetKm / guessKm;
}

export function getErrorDirection(guessKm: number, targetKm: number): ErrorDirection {
  assertValidDistance(guessKm, 'guessKm');
  assertValidDistance(targetKm, 'targetKm');

  if (guessKm === targetKm) {
    return 'exact';
  }

  return guessKm > targetKm ? 'too_far' : 'too_close';
}

export function formatErrorMultiplier(guessKm: number, targetKm: number): string {
  const direction = getErrorDirection(guessKm, targetKm);
  if (direction === 'exact') {
    return '1.0× exact';
  }

  const multiplier = calculateErrorMultiplier(guessKm, targetKm);
  const label = direction === 'too_far' ? 'too far' : 'too close';
  return `${formatMultiplier(multiplier)}× ${label}`;
}

export function formatMultiplier(multiplier: number): string {
  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    throw new RangeError('multiplier must be finite and greater than zero');
  }

  return multiplier.toFixed(1);
}

export function scoreGuess(guessKm: number, targetKm: number): ScoringResult {
  const direction = getErrorDirection(guessKm, targetKm);

  return {
    score: calculateScore(guessKm, targetKm),
    logError: calculateLogError(guessKm, targetKm),
    errorMultiplier: calculateErrorMultiplier(guessKm, targetKm),
    direction,
    errorDescription: formatErrorMultiplier(guessKm, targetKm),
  };
}

export function scoreChoice(selectedIndex: number, correctIndex: number): number {
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) {
    throw new RangeError('selectedIndex must be an integer from 0 to 3');
  }
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
    throw new RangeError('correctIndex must be an integer from 0 to 3');
  }

  return selectedIndex === correctIndex ? 1000 : 0;
}

export function scoreSpeed(guessKmS: number, targetKmS: number): number {
  return calculateScore(guessKmS, targetKmS);
}

export function applyScoreMultiplier(score: number, multiplier: number): number {
  if (!Number.isFinite(score) || score < 0) {
    throw new RangeError('score must be finite and greater than or equal to zero');
  }
  if (!Number.isInteger(multiplier) || multiplier < 1) {
    throw new RangeError('multiplier must be a positive integer');
  }

  return Math.round(score * multiplier);
}
