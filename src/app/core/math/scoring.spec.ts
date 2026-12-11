import { describe, expect, it } from 'vitest';
import {
  applyScoreMultiplier,
  calculateErrorMultiplier,
  calculateLogError,
  calculateScore,
  formatErrorMultiplier,
  scoreChoice,
  scoreGuess,
  scoreSpeed,
} from './scoring';

describe('scoring', () => {
  it('applies integer difficulty multipliers to round scores', () => {
    expect(applyScoreMultiplier(1000, 1)).toBe(1000);
    expect(applyScoreMultiplier(1000, 4)).toBe(4000);
    expect(applyScoreMultiplier(437, 3)).toBe(1311);
    expect(applyScoreMultiplier(0, 2)).toBe(0);
    expect(() => applyScoreMultiplier(-1, 2)).toThrow(RangeError);
    expect(() => applyScoreMultiplier(100, 0)).toThrow(RangeError);
    expect(() => applyScoreMultiplier(100, 1.5)).toThrow(RangeError);
  });

  it('gives an exact guess 1000 points', () => {
    expect(calculateScore(384_400, 384_400)).toBe(1000);
  });

  it('uses logarithmic decade-based scoring', () => {
    expect(calculateScore(3_844_000, 384_400)).toBe(100);
    expect(calculateScore(38_440, 384_400)).toBe(100);
    expect(calculateScore(38_440_000, 384_400)).toBe(10);
  });

  it('clamps scores to the 0–1000 range', () => {
    expect(calculateScore(384_400, 384_400)).toBeLessThanOrEqual(1000);
    expect(calculateScore(38_440_000_000, 384_400)).toBeGreaterThanOrEqual(0);
  });

  it('calculates absolute log error symmetrically', () => {
    expect(calculateLogError(3_844_000, 384_400)).toBeCloseTo(1, 12);
    expect(calculateLogError(38_440, 384_400)).toBeCloseTo(1, 12);
  });

  it('calculates symmetric error multipliers and labels directions', () => {
    expect(calculateErrorMultiplier(769_400, 384_400)).toBeCloseTo(2.002, 3);
    expect(calculateErrorMultiplier(192_200, 384_400)).toBe(2);
    expect(formatErrorMultiplier(769_400, 384_400)).toBe('2.0× too far');
    expect(formatErrorMultiplier(192_200, 384_400)).toBe('2.0× too close');
  });

  it('returns a complete result for a guess', () => {
    expect(scoreGuess(384_400, 384_400)).toEqual({
      score: 1000,
      logError: 0,
      errorMultiplier: 1,
      direction: 'exact',
      errorDescription: '1.0× exact',
    });
  });

  it('rejects invalid distances', () => {
    expect(() => calculateScore(0, 384_400)).toThrow(RangeError);
    expect(() => calculateErrorMultiplier(Number.NaN, 384_400)).toThrow(RangeError);
  });

  it('scores choice and speed questions', () => {
    expect(scoreChoice(2, 2)).toBe(1000);
    expect(scoreChoice(1, 2)).toBe(0);
    expect(scoreSpeed(20, 10)).toBe(500);
  });

  it('rejects invalid choice indexes', () => {
    expect(() => scoreChoice(-1, 2)).toThrow(RangeError);
    expect(() => scoreChoice(1.5, 2)).toThrow(RangeError);
    expect(() => scoreChoice(4, 2)).toThrow(RangeError);
  });
});
