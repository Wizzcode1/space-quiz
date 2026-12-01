import type * as THREE from 'three';

export interface SpeedPreset {
  readonly timeCompression: number;
  readonly timeCompressionLabel: string;
  initialize(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void;
  update(deltaSeconds: number, actualSpeedKmS: number, ghostSpeedKmS: number): void;
  resetReveal(): void;
  reveal(): void;
  dispose(): void;
}

export const SPEED_PRESET_ANIMATION_SECONDS = 4;

export function timeCompressionForDistance(distanceKm: number, targetSpeedKmS: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    throw new RangeError('Animation distance must be a positive finite number');
  }
  if (!Number.isFinite(targetSpeedKmS) || targetSpeedKmS <= 0) {
    throw new RangeError('Target speed must be a positive finite number');
  }
  return distanceKm / (targetSpeedKmS * SPEED_PRESET_ANIMATION_SECONDS);
}

export function formatTimeCompression(timeCompression: number): string {
  const units = [
    { label: 'dnia', seconds: 86_400 },
    { label: 'h', seconds: 3_600 },
    { label: 'min', seconds: 60 },
    { label: 's', seconds: 1 },
  ] as const;

  for (const unit of units) {
    if (timeCompression >= unit.seconds) {
      return `1 s = ${formatFactor(timeCompression / unit.seconds)} ${unit.label}`;
    }
  }
  return `1 s = ${formatFactor(timeCompression)} s`;
}

function formatFactor(value: number): string {
  if (value >= 100 || (value > 0 && value < 0.01)) {
    return value.toExponential(1).replace('+', '').replace('.', ',');
  }
  return new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 }).format(value);
}
