import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { convertKmToUnit, formatDistance, formatNumber } from '../../core/math/unit-converter';

@Component({
  selector: 'app-reveal-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (result(); as r) {
      <section class="panel" role="dialog" aria-modal="true" aria-label="Podsumowanie rundy">
        <p class="score">
          <span class="score-value">{{ r.score }}</span>
          <span class="score-max">/ 1000</span>
        </p>

        <dl class="compare">
          <div>
            <dt>Twój strzał</dt>
            <dd>{{ guess() }}</dd>
          </div>
          <div>
            <dt>Rzeczywistość</dt>
            <dd>{{ actual() }}</dd>
          </div>
        </dl>

        <p class="error">{{ errorText() }}</p>
        <p class="scale">{{ scaleText() }}</p>

        <button type="button" class="again" (click)="playAgain()">Zagraj ponownie</button>
      </section>
    }
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      pointer-events: none;
      color: #f2f5ff;
      font-family: system-ui, sans-serif;
      padding-top: env(safe-area-inset-top);
      padding-right: env(safe-area-inset-right);
      padding-bottom: env(safe-area-inset-bottom);
      padding-left: env(safe-area-inset-left);
    }
    .panel {
      pointer-events: auto;
      box-sizing: border-box;
      width: 100%;
      max-width: 32rem;
      max-height: 100%;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem 1.25rem;
      border-radius: 1rem 1rem 0 0;
      background: rgba(8, 12, 28, 0.9);
      backdrop-filter: blur(10px);
      text-align: center;
    }
    .score {
      margin: 0;
    }
    .score-value {
      font-size: 3rem;
      font-weight: 800;
      color: #ffb020;
      font-variant-numeric: tabular-nums;
    }
    .score-max {
      margin-left: 0.3rem;
      opacity: 0.7;
    }
    .compare {
      display: flex;
      gap: 0.75rem;
      margin: 0;
    }
    .compare > div {
      flex: 1;
      padding: 0.5rem;
      border-radius: 0.6rem;
      background: rgba(255, 255, 255, 0.08);
    }
    dt {
      font-size: 0.8rem;
      opacity: 0.7;
    }
    dd {
      margin: 0.2rem 0 0;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .error {
      margin: 0;
      font-weight: 600;
    }
    .scale {
      margin: 0;
      font-size: 0.9rem;
      opacity: 0.85;
    }
    .again {
      min-height: 44px;
      border: 0;
      border-radius: 0.6rem;
      background: #3d6bff;
      color: #fff;
      font-size: 1rem;
      font-weight: 700;
    }
  `,
})
export class RevealPanelComponent {
  private readonly store = inject(QuizSessionStore);

  protected readonly result = computed(() =>
    this.store.phase() === 'REVEAL' ? this.store.currentResult()?.scoring : null,
  );

  protected readonly guess = computed(() => formatDistance(this.store.currentDistanceKm(), 'km'));

  protected readonly actual = computed(() => {
    const question = this.store.currentQuestion();
    return question?.kind === 'distance' ? formatDistance(question.targetKm, 'km') : '';
  });

  protected readonly errorText = computed(() => {
    const r = this.result();
    if (!r) {
      return '';
    }
    switch (r.direction) {
      case 'exact':
        return 'Trafiłeś idealnie!';
      case 'too_far':
        return `Za daleko — ${r.errorMultiplier.toFixed(1)}× więcej niż w rzeczywistości`;
      case 'too_close':
        return `Za blisko — ${r.errorMultiplier.toFixed(1)}× mniej niż w rzeczywistości`;
    }
  });

  protected readonly scaleText = computed(() => {
    const question = this.store.currentQuestion();
    if (question?.kind !== 'distance') {
      return '';
    }
    const diameters = convertKmToUnit(question.targetKm, 'earth_diameters');
    return `To około ${formatNumber(diameters, 1)} średnic Ziemi.`;
  });

  protected playAgain(): void {
    if (this.store.currentIndex() === this.store.questions().length - 1) {
      this.store.finish();
      return;
    }
    this.store.next();
  }
}
