/** Upper bound for the renderer pixel ratio; higher densities cost fill-rate without visible gain on phones. */
export const MAX_PIXEL_RATIO = 2;
/** Lowest pixel ratio the frame budget governor may degrade to (never below the device ratio itself). */
export const MIN_PIXEL_RATIO = 1;

export function cappedPixelRatio(devicePixelRatio: number, max = MAX_PIXEL_RATIO): number {
  if (!Number.isFinite(devicePixelRatio) || devicePixelRatio <= 0) {
    return MIN_PIXEL_RATIO;
  }
  return Math.min(devicePixelRatio, max);
}

export interface FrameBudgetOptions {
  /** Frame rate the renderer should sustain. */
  readonly targetFps?: number;
  /** Allowed slack over the ideal frame time before quality drops (1.2 → below ~50 FPS at 60 FPS target). */
  readonly tolerance?: number;
  /** Frames averaged per decision window. */
  readonly sampleSize?: number;
  /** Frames ignored after (re)start, e.g. shader compilation right after a mode change. */
  readonly warmupFrames?: number;
  /** Pixel ratio removed per over-budget window. */
  readonly step?: number;
  /** Frame deltas above this are stalls (GC, tab switch) and are not sampled. */
  readonly stallSeconds?: number;
  readonly minPixelRatio?: number;
}

/**
 * Adaptive resolution: when the average frame time misses the budget, the pixel ratio is lowered
 * step by step down to `minPixelRatio`. Quality is never raised again within a session to avoid oscillation.
 */
export class FrameBudgetGovernor {
  private readonly budgetSeconds: number;
  private readonly sampleSize: number;
  private readonly warmupFrames: number;
  private readonly step: number;
  private readonly stallSeconds: number;
  private readonly minPixelRatio: number;

  private ceiling: number;
  private drops = 0;
  private sampledSeconds = 0;
  private sampledFrames = 0;
  private warmupRemaining: number;

  constructor(ceiling: number, options: FrameBudgetOptions = {}) {
    const targetFps = options.targetFps ?? 60;
    const tolerance = options.tolerance ?? 1.2;
    if (!Number.isFinite(targetFps) || targetFps <= 0) {
      throw new RangeError('targetFps must be a positive finite number');
    }
    if (!Number.isFinite(tolerance) || tolerance < 1) {
      throw new RangeError('tolerance must be a finite number >= 1');
    }

    this.budgetSeconds = tolerance / targetFps;
    this.sampleSize = Math.max(1, Math.floor(options.sampleSize ?? 90));
    this.warmupFrames = Math.max(0, Math.floor(options.warmupFrames ?? 30));
    this.step = options.step ?? 0.5;
    this.stallSeconds = options.stallSeconds ?? 0.25;
    this.minPixelRatio = options.minPixelRatio ?? MIN_PIXEL_RATIO;
    if (!(this.step > 0)) {
      throw new RangeError('step must be positive');
    }
    this.ceiling = cappedPixelRatio(ceiling);
    this.warmupRemaining = this.warmupFrames;
  }

  get pixelRatio(): number {
    return Math.max(this.floor, this.ceiling - this.drops * this.step);
  }

  /** Updates the device-dependent ceiling (DPR change, zoom, monitor switch); keeps earlier degradations. */
  setCeiling(ceiling: number): number {
    this.ceiling = cappedPixelRatio(ceiling);
    this.reset();
    return this.pixelRatio;
  }

  /** Discards the current window; call after pauses so resumed frames are judged on their own. */
  reset(): void {
    this.sampledSeconds = 0;
    this.sampledFrames = 0;
    this.warmupRemaining = this.warmupFrames;
  }

  /** Records one frame; returns the new pixel ratio when quality had to drop, otherwise `null`. */
  sample(deltaSeconds: number): number | null {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0 || deltaSeconds > this.stallSeconds) {
      return null;
    }
    if (this.warmupRemaining > 0) {
      this.warmupRemaining--;
      return null;
    }

    this.sampledSeconds += deltaSeconds;
    this.sampledFrames++;
    if (this.sampledFrames < this.sampleSize) {
      return null;
    }

    const averageSeconds = this.sampledSeconds / this.sampledFrames;
    this.sampledSeconds = 0;
    this.sampledFrames = 0;
    if (averageSeconds <= this.budgetSeconds || this.pixelRatio <= this.floor) {
      return null;
    }

    this.drops++;
    return this.pixelRatio;
  }

  private get floor(): number {
    return Math.min(this.minPixelRatio, this.ceiling);
  }
}
