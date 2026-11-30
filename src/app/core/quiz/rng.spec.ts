import { describe, expect, it } from 'vitest';
import { mulberry32 } from './rng';

describe('mulberry32', () => {
  it('reproduces the same sequence for the same seed', () => {
    const first = mulberry32(2026);
    const second = mulberry32(2026);

    const firstSequence = Array.from({ length: 20 }, () => first());
    const secondSequence = Array.from({ length: 20 }, () => second());

    expect(firstSequence).toEqual(secondSequence);
    expect(firstSequence.every((value) => value >= 0 && value < 1)).toBe(true);
  });

  it('produces a different sequence for a different seed', () => {
    const first = mulberry32(1);
    const second = mulberry32(2);

    expect(Array.from({ length: 5 }, () => first())).not.toEqual(
      Array.from({ length: 5 }, () => second()),
    );
  });

  it('rejects a non-finite seed', () => {
    expect(() => mulberry32(Number.NaN)).toThrow(RangeError);
    expect(() => mulberry32(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});
