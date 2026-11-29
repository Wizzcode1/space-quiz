function assertValidRange(minKm: number, maxKm: number): void {
  if (
    !Number.isFinite(minKm) ||
    !Number.isFinite(maxKm) ||
    minKm <= 0 ||
    maxKm <= 0 ||
    minKm >= maxKm
  ) {
    throw new RangeError('minKm and maxKm must be finite and satisfy 0 < minKm < maxKm');
  }
}

export function normalizedToDistanceKm(x: number, minKm: number, maxKm: number): number {
  assertValidRange(minKm, maxKm);

  if (!Number.isFinite(x)) {
    throw new RangeError('x must be finite');
  }

  const clampedX = Math.min(1, Math.max(0, x));
  return minKm * Math.pow(maxKm / minKm, clampedX);
}

export function distanceKmToNormalized(km: number, minKm: number, maxKm: number): number {
  assertValidRange(minKm, maxKm);

  if (!Number.isFinite(km) || km <= 0) {
    throw new RangeError('km must be finite and greater than zero');
  }

  if (km <= minKm) {
    return 0;
  }

  if (km >= maxKm) {
    return 1;
  }

  const normalized =
    Math.log(km / minKm) / Math.log(maxKm / minKm);

  return Math.min(1, Math.max(0, normalized));
}
