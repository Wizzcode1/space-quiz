import { describe, expect, it } from 'vitest';
import { cappedPixelRatio, FrameBudgetGovernor } from './render-budget';

const FRAME_60 = 1 / 60;
const FRAME_30 = 1 / 30;

function feed(governor: FrameBudgetGovernor, delta: number, frames: number): (number | null)[] {
  return Array.from({ length: frames }, () => governor.sample(delta));
}

describe('cappedPixelRatio', () => {
  it('caps dense displays at 2 and keeps lower ratios untouched', () => {
    expect(cappedPixelRatio(3)).toBe(2);
    expect(cappedPixelRatio(2.625)).toBe(2);
    expect(cappedPixelRatio(2)).toBe(2);
    expect(cappedPixelRatio(1.5)).toBe(1.5);
    expect(cappedPixelRatio(0.75)).toBe(0.75);
  });

  it('falls back to 1 for missing or invalid ratios', () => {
    for (const value of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(cappedPixelRatio(value)).toBe(1);
    }
  });
});

describe('FrameBudgetGovernor', () => {
  const options = { sampleSize: 10, warmupFrames: 5 } as const;

  it('starts at the capped device ratio', () => {
    expect(new FrameBudgetGovernor(3).pixelRatio).toBe(2);
    expect(new FrameBudgetGovernor(1.5).pixelRatio).toBe(1.5);
  });

  it('keeps full resolution while frames fit the 60 FPS budget', () => {
    const governor = new FrameBudgetGovernor(2, options);
    expect(feed(governor, FRAME_60, 200).every((result) => result === null)).toBe(true);
    expect(governor.pixelRatio).toBe(2);
  });

  it('steps the pixel ratio down window by window and never below 1', () => {
    const governor = new FrameBudgetGovernor(2, options);
    const drops = feed(governor, FRAME_30, 5 + 10 * 5).filter((result) => result !== null);
    expect(drops).toEqual([1.5, 1]);
    expect(governor.pixelRatio).toBe(1);
  });

  it('ignores warm-up frames and stalls such as GC pauses or tab switches', () => {
    const governor = new FrameBudgetGovernor(2, options);
    feed(governor, FRAME_30, 5);
    feed(governor, 2, 50);
    feed(governor, Number.NaN, 5);
    feed(governor, 0, 5);
    expect(feed(governor, FRAME_60, 10).every((result) => result === null)).toBe(true);
    expect(governor.pixelRatio).toBe(2);
  });

  it('discards a partial window and re-applies warm-up on reset', () => {
    const governor = new FrameBudgetGovernor(2, options);
    feed(governor, FRAME_30, 5 + 9);
    governor.reset();
    expect(feed(governor, FRAME_30, 5 + 9).every((result) => result === null)).toBe(true);
    expect(governor.sample(FRAME_30)).toBe(1.5);
  });

  it('never degrades a device whose ratio is already at or below the floor', () => {
    const governor = new FrameBudgetGovernor(0.75, options);
    expect(feed(governor, FRAME_30, 100).every((result) => result === null)).toBe(true);
    expect(governor.pixelRatio).toBe(0.75);
  });

  it('keeps earlier degradations when the device ceiling changes', () => {
    const governor = new FrameBudgetGovernor(2, options);
    feed(governor, FRAME_30, 5 + 10);
    expect(governor.pixelRatio).toBe(1.5);
    expect(governor.setCeiling(1)).toBe(1);
    expect(governor.setCeiling(3)).toBe(1.5);
  });

  it('rejects invalid configuration', () => {
    expect(() => new FrameBudgetGovernor(2, { targetFps: 0 })).toThrow(RangeError);
    expect(() => new FrameBudgetGovernor(2, { tolerance: 0.5 })).toThrow(RangeError);
    expect(() => new FrameBudgetGovernor(2, { step: 0 })).toThrow(RangeError);
  });
});
