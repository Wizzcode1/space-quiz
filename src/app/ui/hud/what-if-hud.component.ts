import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import type { RoundMode } from '../../engine/modes/round-mode.interface';
import { ScenarioMode } from '../../engine/modes/scenario-mode';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';
import { FocusOnEnterDirective } from '../focus-on-enter.directive';
import { RevealPanelComponent } from '../reveal/reveal-panel.component';
import { ChoicePanelComponent } from './choice-panel.component';

type WhatIfStage = 'loading' | 'setup' | 'question' | 'outcome' | 'reveal' | 'replay';

@Component({
  selector: 'app-what-if-hud',
  imports: [SpaceCanvasComponent, ChoicePanelComponent, RevealPanelComponent, FocusOnEnterDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (activeMode of canvasModes(); track activeMode) {
      <app-space-canvas [mode]="activeMode" (initialized)="startPlayback($event)" />
    }

    @if (stage() === 'question') {
      <app-choice-panel eyebrow="Co się stanie?" />
    } @else if (stage() === 'reveal') {
      <app-reveal-panel>
        <button reveal-action type="button" class="replay" (click)="replay()">Powtórz animację</button>
      </app-reveal-panel>
    } @else {
      <div class="playback-status">
        <p id="scenario-playback-status">
          {{
            stage() === 'outcome'
              ? 'Odtwarzanie skutku…'
              : stage() === 'replay'
                ? 'Powtórka animacji…'
                : 'Odtwarzanie scenariusza…'
          }}
        </p>
        <button type="button" class="skip" aria-describedby="scenario-playback-status"
          appFocusOnEnter (click)="skip()">Pomiń animację</button>
      </div>
    }
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      color: #f2f5ff;
      font-family: system-ui, sans-serif;
    }
    app-space-canvas {
      position: absolute;
      inset: 0;
    }
    .playback-status {
      position: absolute;
      z-index: 2;
      right: calc(env(safe-area-inset-right) + 1rem);
      bottom: calc(env(safe-area-inset-bottom) + 1.25rem);
      left: calc(env(safe-area-inset-left) + 1rem);
      display: grid;
      justify-items: center;
      gap: 0.75rem;
      box-sizing: border-box;
      max-width: 24rem;
      max-height: calc(100% - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 5rem);
      overflow-y: auto;
      margin: 0 auto;
      padding: 0.9rem;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 0.9rem;
      background: #10162c;
      text-align: center;
    }
    .playback-status p {
      margin: 0;
      font-weight: 700;
    }
    .skip,
    .replay {
      min-height: 44px;
      padding: 0.65rem 1rem;
      border: 1px solid #8e9dc5;
      border-radius: 0.65rem;
      background: #274cbe;
      color: inherit;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
  `,
})
export class WhatIfHudComponent {
  private readonly store = inject(QuizSessionStore);
  private playbackVersion = 0;
  private setupWasSkipped = false;

  protected readonly mode = signal<ScenarioMode>(this.createMode());
  protected readonly stage = signal<WhatIfStage>('loading');
  protected readonly canvasModes = computed(() => [this.mode()]);

  constructor() {
    effect(() => {
      if (this.store.phase() === 'REVEAL' && this.stage() === 'question') {
        this.playOutcome(this.mode());
      }
    });
  }

  protected startPlayback(initializedMode: RoundMode): void {
    if (!(initializedMode instanceof ScenarioMode) || initializedMode !== this.mode()) {
      return;
    }

    const replay = this.stage() === 'replay';
    if (!replay && this.stage() !== 'loading') {
      return;
    }
    this.stage.set(replay ? 'replay' : 'setup');
    const version = ++this.playbackVersion;

    void initializedMode
      .playSetup()
      .then(async () => {
        if (!this.isCurrent(version, initializedMode)) {
          return;
        }

        if (replay) {
          await initializedMode.playOutcome();
          if (this.isCurrent(version, initializedMode)) {
            this.stage.set('reveal');
          }
          return;
        }

        this.stage.set('question');
      })
      .catch(() => {
        if (this.isCurrent(version, initializedMode)) {
          this.stage.set(replay ? 'reveal' : 'question');
        }
      });
  }

  protected skip(): void {
    const mode = this.mode();
    mode.skip();
    ++this.playbackVersion;
    if (this.stage() === 'replay') {
      this.stage.set('reveal');
      return;
    }

    this.setupWasSkipped = this.stage() !== 'outcome';
    this.stage.set(this.stage() === 'outcome' ? 'reveal' : 'question');
  }

  protected replay(): void {
    this.setupWasSkipped = false;
    this.stage.set('replay');
    this.mode.set(this.createMode());
  }

  private playOutcome(mode: ScenarioMode): void {
    if (this.setupWasSkipped) {
      this.stage.set('reveal');
      return;
    }

    this.stage.set('outcome');
    const version = ++this.playbackVersion;
    void mode
      .playOutcome()
      .then(() => {
        if (this.isCurrent(version, mode)) {
          this.stage.set('reveal');
        }
      })
      .catch(() => {
        if (this.isCurrent(version, mode)) {
          this.stage.set('reveal');
        }
      });
  }

  private createMode(): ScenarioMode {
    const question = this.store.currentQuestion();
    if (question?.kind !== 'what-if') {
      throw new Error('What-if HUD requires a what-if question');
    }
    return new ScenarioMode(question);
  }

  private isCurrent(version: number, mode: ScenarioMode): boolean {
    return version === this.playbackVersion && mode === this.mode();
  }
}
