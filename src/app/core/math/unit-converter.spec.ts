import { describe, expect, it } from 'vitest';
import {
  UNIT_FACTORS_KM,
  convertKmToUnit,
  convertUnitToKm,
  formatDistance,
  formatNumber,
  kmToUnit,
  unitToKm,
  type DistanceUnit,
} from './unit-converter';

describe('unit-converter', () => {
  const units: DistanceUnit[] = [
    'km',
    'thousand_km',
    'million_km',
    'earth_diameters',
    'au',
    'light_years',
  ];

  it('uses one-factor conversion in both directions', () => {
    for (const unit of units) {
      expect(convertKmToUnit(UNIT_FACTORS_KM[unit], unit)).toBe(1);
      expect(convertUnitToKm(1, unit)).toBe(UNIT_FACTORS_KM[unit]);
    }
  });

  it('converts astronomical and Earth-scale values', () => {
    expect(convertKmToUnit(384_400, 'thousand_km')).toBe(384.4);
    expect(convertKmToUnit(384_400, 'earth_diameters')).toBeCloseTo(30.168, 3);
    expect(convertUnitToKm(1, 'au')).toBe(149_597_870.7);
    expect(convertUnitToKm(1, 'light_years')).toBe(9_460_730_472_580.8);
  });

  it('round-trips all supported units', () => {
    for (const unit of units) {
      for (const km of [0, 1, 384_400, 149_597_870.7, 9_460_730_472_580.8]) {
        const converted = convertKmToUnit(km, unit);
        expect(convertUnitToKm(converted, unit)).toBeCloseTo(km, 8);
      }
    }
  });

  it('provides backwards-compatible short conversion names', () => {
    expect(kmToUnit(384_400, 'thousand_km')).toBe(384.4);
    expect(unitToKm(384.4, 'thousand_km')).toBe(384_400);
  });

  it('formats numbers with grouping and configurable precision', () => {
    expect(formatNumber(384400)).toBe('384\u00a0400');
    expect(formatNumber(384.4, 1)).toBe('384,4');
    expect(formatNumber(384.444, 2)).toBe('384,44');
    expect(formatNumber(2, 1, 1)).toBe('2,0');
  });

  it('formats km and selected unit values for UI', () => {
    expect(formatDistance(384_400, 'km')).toBe('384\u00a0400 km');
    expect(formatDistance(384_400, 'thousand_km')).toBe('384,4 tys. km');
    expect(formatDistance(384_400, 'earth_diameters')).toBe('30,17 \u015brednic Ziemi');
  });

  it('rejects invalid values and precision', () => {
    expect(() => convertKmToUnit(-1, 'km')).toThrow(RangeError);
    expect(() => convertUnitToKm(Number.NaN, 'au')).toThrow(RangeError);
    expect(() => formatNumber(12, -1)).toThrow(RangeError);
    expect(() => formatNumber(12, 1, 2)).toThrow(RangeError);
  });
});
