function assertValidRange(min: number, max: number): void {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max <= 0 || min >= max) {
    throw new RangeError('min and max must be finite and satisfy 0 < min < max');
  }
}

export function normalizedToValue(x: number, min: number, max: number): number {
  assertValidRange(min, max);

  if (!Number.isFinite(x)) {
    throw new RangeError('x must be finite');
  }

  const clampedX = Math.min(1, Math.max(0, x));
  return min * Math.pow(max / min, clampedX);
}

export function valueToNormalized(value: number, min: number, max: number): number {
  assertValidRange(min, max);

  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError('value must be finite and greater than zero');
  }

  if (value <= min) {
    return 0;
  }

  if (value >= max) {
    return 1;
  }

  const normalized = Math.log(value / min) / Math.log(max / min);

  return Math.min(1, Math.max(0, normalized));
}

export function normalizedToDistanceKm(x: number, minKm: number, maxKm: number): number {
  return normalizedToValue(x, minKm, maxKm);
}

export function distanceKmToNormalized(km: number, minKm: number, maxKm: number): number {
  return valueToNormalized(km, minKm, maxKm);
}
