import { formatNumber } from './unit-converter';

export type SpeedUnit = 'km_h' | 'km_s' | 'm_s' | 'percent_c';

export const SPEED_OF_LIGHT_KM_S = 299_792.458;

export const UNIT_FACTORS_KM_S: Readonly<Record<SpeedUnit, number>> = {
  km_h: 1 / 3_600,
  km_s: 1,
  m_s: 1 / 1_000,
  percent_c: SPEED_OF_LIGHT_KM_S / 100,
};

const UNIT_LABELS: Readonly<Record<SpeedUnit, string>> = {
  km_h: 'km/h',
  km_s: 'km/s',
  m_s: 'm/s',
  percent_c: '% c',
};

function assertValidSpeed(value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError('speed must be finite and greater than or equal to zero');
  }
}

function assertValidUnit(unit: SpeedUnit): void {
  if (!(unit in UNIT_FACTORS_KM_S)) {
    throw new RangeError(`unsupported speed unit: ${unit}`);
  }
}

export function convertKmSToUnit(kmS: number, unit: SpeedUnit): number {
  assertValidSpeed(kmS);
  assertValidUnit(unit);
  return kmS / UNIT_FACTORS_KM_S[unit];
}

export function convertUnitToKmS(value: number, unit: SpeedUnit): number {
  assertValidSpeed(value);
  assertValidUnit(unit);
  return value * UNIT_FACTORS_KM_S[unit];
}

export function kmSToUnit(kmS: number, unit: SpeedUnit): number {
  return convertKmSToUnit(kmS, unit);
}

export function unitToKmS(value: number, unit: SpeedUnit): number {
  return convertUnitToKmS(value, unit);
}

export function formatSpeed(kmS: number, unit: SpeedUnit): string {
  const value = convertKmSToUnit(kmS, unit);
  const maximumFractionDigits = unit === 'km_h' || unit === 'm_s' ? 0 : unit === 'km_s' ? 2 : 4;

  return `${formatNumber(value, maximumFractionDigits)} ${UNIT_LABELS[unit]}`;
}

export function formatSpeedComparison(
  speedKmS: number,
  referenceKmS: number,
  referenceName: string,
): string {
  assertValidSpeed(speedKmS);
  assertValidSpeed(referenceKmS);
  if (referenceKmS === 0) {
    throw new RangeError('reference speed must be greater than zero');
  }
  if (referenceName.trim().length === 0) {
    throw new RangeError('referenceName must not be empty');
  }

  const ratio = speedKmS / referenceKmS;
  if (ratio === 1) {
    return `tak samo szybko jak ${referenceName}`;
  }
  if (ratio === 0) {
    return `bez ruchu w porównaniu z ${referenceName}`;
  }

  return ratio > 1
    ? `${formatNumber(ratio, 1)}× szybciej niż ${referenceName}`
    : `${formatNumber(1 / ratio, 1)}× wolniej niż ${referenceName}`;
}
