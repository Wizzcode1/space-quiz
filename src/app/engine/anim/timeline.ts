export type EasingFunction = (progress: number) => number;

export interface TimelineOptions {
  readonly reducedMotion?: boolean;
}

interface ScheduledTween {
  durationSeconds: number;
  elapsedSeconds: number;
  update: (progress: number) => void;
  easing: EasingFunction;
  resolve: () => void;
  reject: (reason: unknown) => void;
}

interface ScheduledLoop {
  durationSeconds: number;
  elapsedSeconds: number;
  update: (progress: number) => void;
}

export const linear: EasingFunction = (progress) => progress;
export const easeInOutCubic: EasingFunction = (progress) =>
  progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
export const easeOutCubic: EasingFunction = (progress) => 1 - Math.pow(1 - progress, 3);

function systemPrefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function assertDeltaSeconds(deltaSeconds: number): void {
  if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
    throw new RangeError('deltaSeconds must be finite and greater than or equal to zero');
  }
}

function assertDuration(durationSeconds: number): void {
  if (!Number.isFinite(durationSeconds) || durationSeconds < 0) {
    throw new RangeError('durationSeconds must be finite and greater than or equal to zero');
  }
}

export class Timeline {
  private readonly tweens = new Set<ScheduledTween>();
  private readonly loops = new Set<ScheduledLoop>();
  private disposed = false;

  constructor(options: TimelineOptions = {}) {
    this.reducedMotion = options.reducedMotion ?? systemPrefersReducedMotion();
  }

  reducedMotion: boolean;

  tween(
    durationSeconds: number,
    update: (progress: number) => void,
    easing: EasingFunction = linear,
  ): Promise<void> {
    this.assertActive();
    assertDuration(durationSeconds);

    if (this.reducedMotion || durationSeconds === 0) {
      return new Promise<void>((resolve, reject) => {
        try {
          update(1);
          resolve();
        } catch (error: unknown) {
          reject(error);
        }
      });
    }

    return new Promise<void>((resolve, reject) => {
      try {
        update(0);
      } catch (error: unknown) {
        reject(error);
        return;
      }
      this.tweens.add({
        durationSeconds,
        elapsedSeconds: 0,
        update,
        easing,
        resolve,
        reject,
      });
    });
  }

  wait(durationSeconds: number): Promise<void> {
    return this.tween(durationSeconds, () => undefined);
  }

  loop(durationSeconds: number, update: (progress: number) => void): () => void {
    this.assertActive();
    assertDuration(durationSeconds);
    if (durationSeconds === 0) {
      throw new RangeError('Loop durationSeconds must be greater than zero');
    }

    const loop: ScheduledLoop = {
      durationSeconds,
      elapsedSeconds: 0,
      update,
    };
    this.loops.add(loop);
    if (this.reducedMotion) {
      update(0.5);
      return () => this.loops.delete(loop);
    }

    update(0);
    return () => this.loops.delete(loop);
  }

  setReducedMotion(reducedMotion: boolean): void {
    if (this.disposed) {
      return;
    }
    this.reducedMotion = reducedMotion;
    if (reducedMotion) {
      this.finishTweens();
      for (const loop of this.loops) {
        loop.update(0.5);
      }
    }
  }

  update(deltaSeconds: number): void {
    this.assertActive();
    assertDeltaSeconds(deltaSeconds);

    for (const tween of [...this.tweens]) {
      tween.elapsedSeconds += deltaSeconds;
      const progress = Math.min(1, tween.elapsedSeconds / tween.durationSeconds);
      try {
        tween.update(tween.easing(progress));
      } catch (error: unknown) {
        this.tweens.delete(tween);
        tween.reject(error);
        continue;
      }
      if (progress === 1) {
        this.tweens.delete(tween);
        tween.resolve();
      }
    }

    for (const loop of [...this.loops]) {
      if (this.reducedMotion) {
        continue;
      }
      loop.elapsedSeconds = (loop.elapsedSeconds + deltaSeconds) % loop.durationSeconds;
      loop.update(loop.elapsedSeconds / loop.durationSeconds);
    }
  }

  skip(): void {
    if (this.disposed) {
      return;
    }

    this.finishTweens();
    for (const loop of [...this.loops]) {
      loop.update(1);
    }
    this.loops.clear();
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    for (const tween of this.tweens) {
      tween.resolve();
    }
    this.tweens.clear();
    this.loops.clear();
  }

  private finishTweens(): void {
    for (const tween of [...this.tweens]) {
      this.tweens.delete(tween);
      try {
        tween.update(1);
        tween.resolve();
      } catch (error: unknown) {
        tween.reject(error);
      }
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Timeline has been disposed');
    }
  }
}
