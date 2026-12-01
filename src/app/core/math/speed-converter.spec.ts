import { describe, expect, it } from 'vitest';
import {
  SPEED_OF_LIGHT_KM_S,
  UNIT_FACTORS_KM_S,
  convertKmSToUnit,
  convertUnitToKmS,
  formatSpeed,
  formatSpeedComparison,
  kmSToUnit,
  unitToKmS,
  type SpeedUnit,
} from './speed-converter';

describe('speed-converter', () => {
  const units: SpeedUnit[] = ['km_h', 'km_s', 'm_s', 'percent_c'];

  it('uses one-factor conversion in both directions', () => {
    for (const unit of units) {
      expect(convertKmSToUnit(UNIT_FACTORS_KM_S[unit], unit)).toBeCloseTo(1, 12);
      expect(convertUnitToKmS(1, unit)).toBe(UNIT_FACTORS_KM_S[unit]);
    }
  });

  it('converts familiar and relativistic speeds', () => {
    expect(convertUnitToKmS(36, 'km_h')).toBeCloseTo(0.01, 12);
    expect(convertUnitToKmS(1_000, 'm_s')).toBe(1);
    expect(convertUnitToKmS(100, 'percent_c')).toBe(SPEED_OF_LIGHT_KM_S);
    expect(convertKmSToUnit(SPEED_OF_LIGHT_KM_S, 'percent_c')).toBe(100);
  });

  it('round-trips every speed unit', () => {
    for (const unit of units) {
      for (const kmS of [0, 0.001, 1, 7.8, SPEED_OF_LIGHT_KM_S]) {
        expect(convertUnitToKmS(convertKmSToUnit(kmS, unit), unit)).toBeCloseTo(kmS, 8);
      }
    }
  });

  it('provides short aliases and UI formatting', () => {
    expect(kmSToUnit(36, 'km_s')).toBe(36);
    expect(unitToKmS(129_600, 'km_h')).toBe(36);
    expect(formatSpeed(7.8, 'km_s')).toBe('7,8 km/s');
    expect(formatSpeed(SPEED_OF_LIGHT_KM_S, 'percent_c')).toBe('100 % c');
  });

  it('formats faster, slower, and equal comparisons', () => {
    expect(formatSpeedComparison(3, 1, 'kula karabinowa')).toBe('3× szybciej niż kula karabinowa');
    expect(formatSpeedComparison(1, 4, 'samolot')).toBe('4× wolniej niż samolot');
    expect(formatSpeedComparison(4, 4, 'obiektu')).toBe('tak samo szybko jak obiektu');
    expect(formatSpeedComparison(0, 4, 'obiektu')).toBe('bez ruchu w porównaniu z obiektu');
  });

  it('rejects negative speeds and empty references', () => {
    expect(() => convertKmSToUnit(-1, 'km_s')).toThrow(RangeError);
    expect(() => convertUnitToKmS(Number.NaN, 'km_h')).toThrow(RangeError);
    expect(() => formatSpeedComparison(1, 0, 'obiekt')).toThrow(RangeError);
    expect(() => formatSpeedComparison(1, 1, '  ')).toThrow(RangeError);
  });
});
