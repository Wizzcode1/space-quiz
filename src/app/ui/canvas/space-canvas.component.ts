import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { distanceKmToNormalized, normalizedToDistanceKm } from '../../core/math/log-scale';
import { DistanceMode } from '../../engine/modes/distance-mode';
import { GestureController } from '../../engine/gesture-controller';
import { SceneManager } from '../../engine/scene-manager';

interface CanvasEngine {
  readonly sceneManager: SceneManager;
  readonly mode: DistanceMode;
  readonly gestures: GestureController;
}

const SYNC_EPSILON = 1e-6;

@Component({
  selector: 'app-space-canvas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<canvas #canvas></canvas>',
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
  private readonly engine = signal<CanvasEngine | null>(null);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const question = this.store.currentQuestion();
      if (question?.kind !== 'distance') {
        throw new Error('SpaceCanvas requires an active distance question');
      }
      const { minKm, maxKm } = question.scale;
      const canvas = this.canvasRef().nativeElement;
      const initialKm = this.store.currentDistanceKm();

      const sceneManager = new SceneManager(canvas);
      const mode = new DistanceMode(initialKm);
      mode.initialize(sceneManager);
      sceneManager.onFrame((delta) => mode.update(delta));

      const gestures = new GestureController(
        canvas,
        distanceKmToNormalized(initialKm, minKm, maxKm),
        (normalized) => {
          if (this.store.phase() !== 'QUESTION') {
            return;
          }
          this.store.setDistanceKm(normalizedToDistanceKm(normalized, minKm, maxKm));
        },
      );

      sceneManager.start();
      destroyRef.onDestroy(() => {
        gestures.dispose();
        mode.dispose();
        sceneManager.dispose();
      });
      this.engine.set({ sceneManager, mode, gestures });
    });

    effect(() => {
      const engine = this.engine();
      const phase = this.store.phase();
      const distanceKm = this.store.currentDistanceKm();
      if (engine === null) {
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
