import { describe, expect, it } from 'vitest';
import {
  distanceKmToNormalized,
  normalizedToDistanceKm,
  normalizedToValue,
  valueToNormalized,
} from './log-scale';

describe('log-scale', () => {
  const minKm = 15_000;
  const maxKm = 5_000_000;

  describe('normalizedToDistanceKm', () => {
    it('maps the endpoints to the configured range', () => {
      expect(normalizedToDistanceKm(0, minKm, maxKm)).toBe(minKm);
      expect(normalizedToDistanceKm(1, minKm, maxKm)).toBe(maxKm);
    });

    it('clamps normalized values outside the 0–1 range', () => {
      expect(normalizedToDistanceKm(-1, minKm, maxKm)).toBe(minKm);
      expect(normalizedToDistanceKm(2, minKm, maxKm)).toBe(maxKm);
    });

    it('maps the midpoint to the geometric mean', () => {
      expect(normalizedToDistanceKm(0.5, minKm, maxKm)).toBeCloseTo(Math.sqrt(minKm * maxKm), 8);
    });
  });

  describe('distanceKmToNormalized', () => {
    it('maps the endpoints to normalized 0 and 1', () => {
      expect(distanceKmToNormalized(minKm, minKm, maxKm)).toBe(0);
      expect(distanceKmToNormalized(maxKm, minKm, maxKm)).toBe(1);
    });

    it('clamps distances below and above the configured range', () => {
      expect(distanceKmToNormalized(1, minKm, maxKm)).toBe(0);
      expect(distanceKmToNormalized(10_000_000, minKm, maxKm)).toBe(1);
    });

    it('round-trips normalized values within the range', () => {
      for (const x of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
        const distanceKm = normalizedToDistanceKm(x, minKm, maxKm);
        expect(distanceKmToNormalized(distanceKm, minKm, maxKm)).toBeCloseTo(x, 12);
      }
    });
  });

  it('rejects invalid logarithmic ranges', () => {
    expect(() => normalizedToDistanceKm(0.5, 0, maxKm)).toThrow(RangeError);
    expect(() => distanceKmToNormalized(384_400, maxKm, minKm)).toThrow(RangeError);
  });

  it('supports arbitrary positive quantities without distance semantics', () => {
    for (const x of [0, 0.25, 0.5, 1]) {
      const speed = normalizedToValue(x, 0.001, 1_000);
      expect(valueToNormalized(speed, 0.001, 1_000)).toBeCloseTo(x, 12);
    }
  });

  it('rejects non-finite scale inputs', () => {
    expect(() => normalizedToValue(Number.NaN, 1, 10)).toThrow(RangeError);
    expect(() => valueToNormalized(0, 1, 10)).toThrow(RangeError);
  });
});
