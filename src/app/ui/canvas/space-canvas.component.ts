import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { distanceKmToNormalized, normalizedToDistanceKm } from '../../core/math/log-scale';
import { DistanceMode } from '../../engine/modes/distance-mode';
import { SpeedMode } from '../../engine/modes/speed-mode';
import type { RoundMode } from '../../engine/modes/round-mode.interface';
import { GestureController } from '../../engine/gesture-controller';
import { SceneManager } from '../../engine/scene-manager';

interface CanvasEngine {
  readonly sceneManager: SceneManager;
  readonly mode: RoundMode;
  readonly gestures: GestureController | null;
}

interface IdleCanvasEngine {
  readonly sceneManager: SceneManager;
}

const SYNC_EPSILON = 1e-6;

@Component({
  selector: 'app-space-canvas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<canvas #canvas aria-hidden="true"></canvas>',
  styles: `
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }
  `,
})
export class SpaceCanvasComponent {
  private readonly store = inject(QuizSessionStore);
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly engine = signal<CanvasEngine | IdleCanvasEngine | null>(null);

  readonly idle = input(false);
  readonly mode = input<RoundMode | null>(null);
  readonly initialized = output<RoundMode>();

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const canvas = this.canvasRef().nativeElement;
      const sceneManager = new SceneManager(canvas);
      if (this.idle()) {
        sceneManager.setIdleMode(true);
        sceneManager.start();
        destroyRef.onDestroy(() => sceneManager.dispose());
        this.engine.set({ sceneManager });
        return;
      }

      const question = this.store.currentQuestion();
      if (question === null) {
        throw new Error('SpaceCanvas requires an active question');
      }
      const activeMode = this.mode();
      if (activeMode === null) {
        throw new Error('SpaceCanvas requires an active round mode');
      }
      activeMode.initialize(sceneManager);
      this.initialized.emit(activeMode);
      sceneManager.onFrame((delta) => activeMode.update(delta));

      const gestures = (() => {
        if (question.kind === 'distance' && activeMode instanceof DistanceMode) {
          return new GestureController(
            canvas,
            distanceKmToNormalized(
              this.store.currentDistanceKm(),
              question.scale.minKm,
              question.scale.maxKm,
            ),
            (normalized) => {
              if (this.store.phase() !== 'QUESTION') {
                return;
              }
              this.store.setDistanceKm(
                normalizedToDistanceKm(normalized, question.scale.minKm, question.scale.maxKm),
              );
            },
          );
        }
        if (question.kind === 'speed' && activeMode instanceof SpeedMode) {
          return new GestureController(canvas, activeMode.normalized, (normalized) => {
            if (this.store.phase() === 'QUESTION') {
              activeMode.setNormalizedValue(normalized);
              this.store.setSpeedKmS(activeMode.speedKmS);
            }
          });
        }
        return null;
      })();

      sceneManager.start();
      destroyRef.onDestroy(() => {
        gestures?.dispose();
        activeMode.dispose();
        sceneManager.dispose();
      });
      this.engine.set({ sceneManager, mode: activeMode, gestures });
    });

    effect(() => {
      const engine = this.engine();
      const phase = this.store.phase();
      const distanceKm = this.store.currentDistanceKm();
      const speedKmS = this.store.currentSpeedKmS();
      if (engine === null) {
        return;
      }
      if (!('mode' in engine)) {
        return;
      }
      if (engine.gestures === null) {
        return;
      }

      if (engine.mode instanceof SpeedMode) {
        if (phase === 'REVEAL') {
          engine.mode.reveal();
          return;
        }

        engine.mode.setSpeedKmS(speedKmS);
        if (Math.abs(engine.gestures.normalizedValue - engine.mode.normalized) > SYNC_EPSILON) {
          engine.gestures.setNormalizedValue(engine.mode.normalized);
        }
        return;
      }
      if (!(engine.mode instanceof DistanceMode)) {
        return;
      }

      if (phase === 'REVEAL') {
        engine.mode.setDistanceKm(distanceKm);
        engine.mode.reveal();
        return;
      }

      const question = this.store.currentQuestion();
      if (question?.kind !== 'distance') {
        return;
      }
      const { minKm, maxKm } = question.scale;
      engine.mode.setDistanceKm(distanceKm);
      const normalized = distanceKmToNormalized(distanceKm, minKm, maxKm);
      // Skip echoes of the gesture's own value so an active drag isn't cancelled.
      if (Math.abs(engine.gestures.normalizedValue - normalized) > SYNC_EPSILON) {
        engine.gestures.setNormalizedValue(normalized);
      }
    });
  }
}
