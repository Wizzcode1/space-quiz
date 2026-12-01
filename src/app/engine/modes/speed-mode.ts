import type { SpeedQuestion } from '../../core/questions/question.model';
import { normalizedToValue, valueToNormalized } from '../../core/math/log-scale';
import type { SceneManager } from '../scene-manager';
import type { RoundMode } from './round-mode.interface';
import { RotatingBodyPreset } from './speed-presets/rotating-body';
import type { SpeedPreset } from './speed-presets/speed-preset.interface';
import { OrbitingBodyPreset } from './speed-presets/orbiting-body';
import { LinearFlybyPreset } from './speed-presets/linear-flyby';

export class SpeedMode implements RoundMode {
  readonly timeCompression: number;
  readonly timeCompressionLabel: string;

  private readonly preset: SpeedPreset;
  private normalizedValue: number;
  private sceneManager: SceneManager | null = null;
  private revealing = false;
  private disposed = false;

  constructor(
    private readonly question: Readonly<SpeedQuestion>,
    initialNormalized = 0,
  ) {
    this.assertQuestion();
    if (!Number.isFinite(initialNormalized)) {
      throw new RangeError('initialNormalized must be finite');
    }
    this.normalizedValue = Math.min(1, Math.max(0, initialNormalized));
    this.preset = this.createPreset();
    this.timeCompression = this.preset.timeCompression;
    this.timeCompressionLabel = this.preset.timeCompressionLabel;
  }

  get normalized(): number {
    return this.normalizedValue;
  }

  get speedKmS(): number {
    return this.speedFromNormalized(this.normalizedValue);
  }

  initialize(sceneManager: SceneManager): void {
    if (this.disposed) {
      throw new Error('Cannot initialize a disposed SpeedMode');
    }
    if (this.sceneManager !== null) {
      throw new Error('SpeedMode is already initialized');
    }

    this.sceneManager = sceneManager;
    this.preset.initialize(sceneManager.scene, sceneManager.camera);
  }

  setNormalizedValue(value: number): void {
    if (!Number.isFinite(value)) {
      throw new RangeError('normalized value must be finite');
    }

    this.normalizedValue = Math.min(1, Math.max(0, value));
    this.revealing = false;
    this.preset.resetReveal();
  }

  setSpeedKmS(speedKmS: number): void {
    if (!Number.isFinite(speedKmS) || speedKmS < 0) {
      throw new RangeError('speedKmS must be finite and greater than or equal to zero');
    }
    this.setNormalizedValue(this.normalizedFromSpeed(speedKmS));
  }

  reveal(): void {
    if (this.disposed) {
      throw new Error('Cannot reveal a disposed SpeedMode');
    }
    if (this.sceneManager === null) {
      throw new Error('Cannot reveal before SpeedMode is initialized');
    }
    if (this.revealing) {
      return;
    }

    this.revealing = true;
    this.preset.reveal();
  }

  update(deltaSeconds: number): void {
    if (this.disposed || this.sceneManager === null) {
      return;
    }

    this.preset.update(
      deltaSeconds,
      this.revealing ? this.question.targetKmS : this.speedKmS,
      this.speedKmS,
    );
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.preset.dispose();
    this.sceneManager = null;
  }

  private speedFromNormalized(normalized: number): number {
    const { minKmS, maxKmS } = this.question.scale;
    if (minKmS === 0) {
      return minKmS + normalized * (maxKmS - minKmS);
    }
    return normalizedToValue(normalized, minKmS, maxKmS);
  }

  private createPreset(): SpeedPreset {
    switch (this.question.preset) {
      case 'rotating-body':
        return new RotatingBodyPreset(this.question.subject, {
          latitudeDeg: this.question.latitudeDeg,
        });
      case 'orbiting-body':
        return new OrbitingBodyPreset(this.question.subject, this.question.targetKmS, {
          orbitRadiusKm: this.question.orbitRadiusKm,
          centralBody: this.question.centralBody,
        });
      case 'linear-flyby':
        return new LinearFlybyPreset(this.question.subject, this.question.targetKmS);
      default:
        throw new RangeError(
          `Speed preset "${this.question.preset}" is not supported by SpeedMode`,
        );
    }
  }

  private normalizedFromSpeed(speedKmS: number): number {
    const { minKmS, maxKmS } = this.question.scale;
    const clampedSpeedKmS = Math.min(maxKmS, Math.max(minKmS, speedKmS));
    if (minKmS === 0) {
      return clampedSpeedKmS / maxKmS;
    }
    return valueToNormalized(clampedSpeedKmS, minKmS, maxKmS);
  }

  private assertQuestion(): void {
    const { minKmS, maxKmS } = this.question.scale;
    if (!Number.isFinite(minKmS) || !Number.isFinite(maxKmS) || minKmS < 0 || maxKmS <= minKmS) {
      throw new RangeError('Speed question scale must satisfy 0 <= minKmS < maxKmS');
    }
    if (
      !Number.isFinite(this.question.targetKmS) ||
      this.question.targetKmS < minKmS ||
      this.question.targetKmS > maxKmS
    ) {
      throw new RangeError('Speed question targetKmS must be a finite value inside its scale');
    }
  }
}
