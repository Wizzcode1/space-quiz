import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  afterRenderEffect,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { formatSpeed } from '../../core/math/speed-converter';
import { convertKmToUnit, formatDistance, formatNumber } from '../../core/math/unit-converter';
import type { ScoringResult } from '../../core/math/scoring';
import type { Question, SpeedQuestion } from '../../core/questions/question.model';
import { QuizSessionStore } from '../../core/state/quiz-session.store';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

interface RevealViewBase {
  readonly score: number;
  readonly question: Question;
}

type RevealView =
  | (RevealViewBase & {
      readonly kind: 'distance';
      readonly guess: string;
      readonly actual: string;
      readonly error: string;
      readonly scale: string;
    })
  | (RevealViewBase & {
      readonly kind: 'speed';
      readonly guess: string;
      readonly actual: string;
      readonly error: string;
      readonly subject: string;
    })
  | (RevealViewBase & {
      readonly kind: 'choice' | 'what-if';
      readonly correct: boolean;
      readonly selectedAnswer: string;
      readonly correctAnswer: string;
    });

@Component({
  selector: 'app-reveal-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (view(); as reveal) {
      <section class="panel" role="dialog" aria-modal="true" aria-label="Podsumowanie rundy">
        <p class="score">
          <span class="score-value">{{ reveal.score }}</span>
          <span class="score-max">/ 1000</span>
        </p>

        @switch (reveal.kind) {
          @case ('distance') {
            <section class="answer-result" aria-label="Wynik pytania o odległość">
              <dl class="compare">
                <div>
                  <dt>Twój strzał</dt>
                  <dd>{{ reveal.guess }}</dd>
                </div>
                <div>
                  <dt>Rzeczywistość</dt>
                  <dd>{{ reveal.actual }}</dd>
                </div>
              </dl>
              <p class="verdict">{{ reveal.error }}</p>
              <p class="context">{{ reveal.scale }}</p>
            </section>
          }
          @case ('speed') {
            <section class="answer-result" aria-label="Wynik pytania o prędkość">
              <dl class="compare">
                <div>
                  <dt>Twój strzał</dt>
                  <dd>{{ reveal.guess }}</dd>
                </div>
                <div>
                  <dt>Rzeczywistość</dt>
                  <dd>{{ reveal.actual }}</dd>
                </div>
              </dl>
              <p class="verdict">{{ reveal.error }}</p>
              <p class="context">Obiekt: {{ reveal.subject }}</p>
            </section>
          }
          @case ('choice') {
            <section class="answer-result" aria-label="Wynik pytania wyboru">
              <p class="verdict" [class.success]="reveal.correct" [class.failure]="!reveal.correct">
                {{ reveal.correct ? 'Poprawna odpowiedź!' : 'Niepoprawna odpowiedź' }}
              </p>
              <dl class="answers">
                <div>
                  <dt>Twoja odpowiedź</dt>
                  <dd>{{ reveal.selectedAnswer }}</dd>
                </div>
                <div>
                  <dt>Poprawna odpowiedź</dt>
                  <dd>{{ reveal.correctAnswer }}</dd>
                </div>
              </dl>
            </section>
          }
          @case ('what-if') {
            <section class="answer-result" aria-label="Wynik scenariusza co się stanie">
              <p class="verdict" [class.success]="reveal.correct" [class.failure]="!reveal.correct">
                {{ reveal.correct ? 'Poprawna odpowiedź!' : 'Niepoprawna odpowiedź' }}
              </p>
              <dl class="answers">
                <div>
                  <dt>Twoja odpowiedź</dt>
                  <dd>{{ reveal.selectedAnswer }}</dd>
                </div>
                <div>
                  <dt>Poprawna odpowiedź</dt>
                  <dd>{{ reveal.correctAnswer }}</dd>
                </div>
              </dl>
            </section>
          }
        }

        <section class="explanation" aria-label="Wyjaśnienie">
          <h2>Wyjaśnienie</h2>
          <p>{{ reveal.question.explanation }}</p>
        </section>

        @if (reveal.question.kind === 'what-if') {
          <aside class="theory" aria-label="Teoria">
            <h2>Teoria</h2>
            <p>{{ reveal.question.theory }}</p>
          </aside>
        }

        <a class="source" [href]="reveal.question.source" target="_blank" rel="noopener noreferrer">
          Źródło
        </a>

        <button #nextButton type="button" class="next" (click)="advance()">{{ nextLabel() }}</button>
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
      background: rgba(8, 12, 28, 0.94);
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
    .answer-result {
      display: grid;
      gap: 0.55rem;
    }
    .compare {
      display: flex;
      gap: 0.75rem;
      margin: 0;
    }
    .compare > div,
    .answers > div {
      flex: 1;
      padding: 0.65rem;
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
    .verdict {
      margin: 0;
      font-weight: 650;
    }
    .verdict.success {
      color: #78e4a8;
    }
    .verdict.failure {
      color: #ff9aa6;
    }
    .context {
      margin: 0;
      font-size: 0.9rem;
      opacity: 0.85;
    }
    .answers {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
      margin: 0;
    }
    .explanation,
    .theory {
      padding: 0.8rem;
      border-radius: 0.75rem;
      background: rgba(255, 255, 255, 0.06);
      text-align: left;
    }
    .theory {
      border: 1px solid rgba(121, 166, 255, 0.4);
      background: rgba(61, 107, 255, 0.12);
    }
    h2 {
      margin: 0 0 0.35rem;
      color: #a9c2ff;
      font-size: 0.78rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .explanation p,
    .theory p {
      margin: 0;
      line-height: 1.45;
    }
    .source {
      align-self: center;
      min-height: 44px;
      display: inline-flex;
      align-items: center;
      color: #a9c2ff;
      font-weight: 650;
    }
    .next {
      min-height: 44px;
      border: 0;
      border-radius: 0.6rem;
      background: #3d6bff;
      color: #fff;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .next:focus-visible,
    .source:focus-visible {
      outline: 3px solid #79a6ff;
      outline-offset: 2px;
    }
  `,
})
export class RevealPanelComponent {
  private readonly store = inject(QuizSessionStore);
  private readonly nextButton = viewChild<ElementRef<HTMLButtonElement>>('nextButton');

  constructor() {
    // Move focus into the dialog so keyboard and screen-reader users land on the reveal.
    afterRenderEffect(() => {
      this.nextButton()?.nativeElement.focus({ preventScroll: true });
    });
  }

  protected readonly nextLabel = computed(() =>
    this.store.currentIndex() === this.store.questions().length - 1 ? 'Wynik' : 'Dalej',
  );

  protected readonly view = computed<RevealView | null>(() => {
    if (this.store.phase() !== 'REVEAL') {
      return null;
    }

    const question = this.store.currentQuestion();
    const result = this.store.currentResult();
    if (question === null || result === null || question.kind !== result.kind) {
      return null;
    }

    switch (question.kind) {
      case 'distance': {
        if (result.answer.kind !== 'distance' || result.scoring === null) {
          return null;
        }
        const scoring = result.scoring;
        const diameters = convertKmToUnit(question.targetKm, 'earth_diameters');
        const unit = this.store.selectedUnit();
        return {
          kind: 'distance',
          score: result.score,
          question,
          guess: formatDistance(result.answer.km, unit),
          actual: formatDistance(question.targetKm, unit),
          error:
            scoring.direction === 'exact'
              ? 'Trafiłeś idealnie!'
              : scoring.direction === 'too_far'
                ? `Za daleko — ${formatNumber(scoring.errorMultiplier, 1, 1)}× więcej niż w rzeczywistości`
                : `Za blisko — ${formatNumber(scoring.errorMultiplier, 1, 1)}× mniej niż w rzeczywistości`,
          scale: `To około ${formatNumber(diameters, 1)} średnic Ziemi.`,
        };
      }
      case 'speed': {
        if (result.answer.kind !== 'speed' || result.scoring === null) {
          return null;
        }
        return this.createSpeedView(
          question,
          result.answer.kmS,
          result.score,
          result.scoring,
          this.store.selectedSpeedUnit(),
        );
      }
      case 'choice':
      case 'what-if': {
        if (
          (result.answer.kind !== 'choice' && result.answer.kind !== 'what-if') ||
          result.answer.kind !== question.kind
        ) {
          return null;
        }
        const selected = result.answer.index;
        const correct = question.correctIndex;
        return {
          kind: question.kind,
          score: result.score,
          question,
          correct: selected === correct,
          selectedAnswer: this.formatOption(question.options[selected], selected),
          correctAnswer: this.formatOption(question.options[correct], correct),
        };
      }
    }
  });

  protected advance(): void {
    if (this.store.currentIndex() === this.store.questions().length - 1) {
      this.store.finish();
      return;
    }
    this.store.next();
  }

  private createSpeedView(
    question: SpeedQuestion,
    guessKmS: number,
    score: number,
    scoring: ScoringResult,
    unit: SpeedQuestion['defaultUnit'],
  ): RevealView {
    return {
      kind: 'speed',
      score,
      question,
      guess: formatSpeed(guessKmS, unit),
      actual: formatSpeed(question.targetKmS, unit),
      error:
        scoring.direction === 'exact'
          ? 'Trafiłeś idealnie!'
          : scoring.direction === 'too_far'
            ? `Za szybko — ${formatNumber(scoring.errorMultiplier, 1, 1)}× szybciej niż w rzeczywistości`
            : `Za wolno — ${formatNumber(scoring.errorMultiplier, 1, 1)}× wolniej niż w rzeczywistości`,
      subject: question.subject.name,
    };
  }

  private formatOption(option: string, index: number): string {
    return `${OPTION_LABELS[index]}. ${option}`;
  }
}
