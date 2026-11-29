export type DistanceUnit =
  | 'km'
  | 'thousand_km'
  | 'million_km'
  | 'earth_diameters'
  | 'au'
  | 'light_years';

export const UNIT_FACTORS_KM: Readonly<Record<DistanceUnit, number>> = {
  km: 1,
  thousand_km: 1_000,
  million_km: 1_000_000,
  earth_diameters: 12_742,
  au: 149_597_870.7,
  light_years: 9_460_730_472_580.8,
};

const UNIT_LABELS: Readonly<Record<DistanceUnit, string>> = {
  km: 'km',
  thousand_km: 'tys. km',
  million_km: 'mln km',
  earth_diameters: 'diameters Earth',
  au: 'AU',
  light_years: 'ly',
};

function assertValidValue(value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError('value must be finite and greater than or equal to zero');
  }
}

function assertValidUnit(unit: DistanceUnit): void {
  if (!(unit in UNIT_FACTORS_KM)) {
    throw new RangeError(`unsupported distance unit: ${unit}`);
  }
}

export function convertKmToUnit(km: number, unit: DistanceUnit): number {
  assertValidValue(km);
  assertValidUnit(unit);
  return km / UNIT_FACTORS_KM[unit];
}

export function convertUnitToKm(value: number, unit: DistanceUnit): number {
  assertValidValue(value);
  assertValidUnit(unit);
  return value * UNIT_FACTORS_KM[unit];
}

export function kmToUnit(km: number, unit: DistanceUnit): number {
  return convertKmToUnit(km, unit);
}

export function unitToKm(value: number, unit: DistanceUnit): number {
  return convertUnitToKm(value, unit);
}

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  assertValidValue(value);

  if (!Number.isInteger(maximumFractionDigits) ||
      maximumFractionDigits < 0 ||
      maximumFractionDigits > 20) {
    throw new RangeError('maximumFractionDigits must be an integer from 0 to 20');
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
    useGrouping: true,
  }).format(value);
}

export function formatDistance(km: number, unit: DistanceUnit): string {
  const value = convertKmToUnit(km, unit);
  const maximumFractionDigits =
    unit === 'km' ? 0 :
    unit === 'thousand_km' || unit === 'million_km' ? 2 :
    unit === 'earth_diameters' ? 2 :
    4;

  return `${formatNumber(value, maximumFractionDigits)} ${UNIT_LABELS[unit]}`;
}
