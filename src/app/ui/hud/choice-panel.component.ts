import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
  inject,
  input,
} from '@angular/core';
import type { CorrectIndex } from '../../core/questions/question.model';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { AnswerFeedback } from '../answer-feedback.service';
import { FocusOnEnterDirective } from '../focus-on-enter.directive';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

@Component({
  selector: 'app-choice-panel',
  imports: [FocusOnEnterDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (question(); as activeQuestion) {
      <header class="question-header">
        @if (eyebrow()) {
          <p class="eyebrow">{{ eyebrow() }}</p>
        }
        <h1 class="question" tabindex="-1" appFocusOnEnter>{{ activeQuestion.prompt }}</h1>
      </header>

      <section class="answers" aria-label="Wybierz odpowiedź">
        @for (option of activeQuestion.options; track $index) {
          <button
            type="button"
            class="answer"
            [class.correct]="isCorrect($index)"
            [class.incorrect]="isIncorrect($index)"
            [disabled]="locked()"
            [attr.aria-keyshortcuts]="OPTION_LABELS[$index] + ' ' + ($index + 1)"
            (click)="select($index)"
          >
            <span class="letter">{{ OPTION_LABELS[$index] }}</span>
            <span>{{ option }}</span>
          </button>
        }
      </section>
    }
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 1rem;
      overflow-y: auto;
      padding-top: calc(env(safe-area-inset-top) + 4.25rem);
      padding-right: calc(env(safe-area-inset-right) + 1rem);
      padding-bottom: calc(env(safe-area-inset-bottom) + 1rem);
      padding-left: calc(env(safe-area-inset-left) + 1rem);
      color: #f2f5ff;
      font-family: system-ui, sans-serif;
    }
    .question-header {
      max-width: 40rem;
      margin: 0 auto;
      padding: 1rem;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 1rem;
      background: #10162c;
    }
    .question {
      margin: 0;
      font-size: clamp(1.1rem, 4vw, 1.5rem);
      font-weight: 700;
      text-align: center;
    }
    .eyebrow {
      margin: 0 0 0.35rem;
      color: #a9c2ff;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-align: center;
      text-transform: uppercase;
    }
    .answers {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
      width: min(100%, 40rem);
      margin: auto auto 0;
    }
    .answer {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-height: 4.25rem;
      padding: 0.75rem;
      border: 1px solid #8e9dc5;
      border-radius: 0.8rem;
      background: #10162c;
      color: inherit;
      font: inherit;
      font-weight: 650;
      text-align: left;
      cursor: pointer;
      overflow-wrap: anywhere;
    }
    .letter {
      display: grid;
      flex: 0 0 2rem;
      width: 2rem;
      height: 2rem;
      place-items: center;
      border-radius: 50%;
      background: rgba(121, 166, 255, 0.2);
      color: #f2f5ff;
      font-weight: 800;
    }
    .answer.correct {
      border-color: #53d68b;
      background: #1b583a;
    }
    .answer.incorrect {
      border-color: #ff7585;
      background: #782436;
    }
    .answer:disabled {
      cursor: default;
    }
    @media (min-width: 42rem) {
      .answers {
        gap: 1rem;
        margin-bottom: 2rem;
      }
      .answer {
        min-height: 5rem;
        padding: 1rem;
      }
    }
  `,
})
export class ChoicePanelComponent {
  private readonly store = inject(QuizSessionStore);
  private readonly feedback = inject(AnswerFeedback);

  readonly eyebrow = input('');

  protected readonly OPTION_LABELS = OPTION_LABELS;

  protected readonly question = computed(() => {
    const question = this.store.currentQuestion();
    return question?.kind === 'choice' || question?.kind === 'what-if' ? question : null;
  });

  protected readonly locked = computed(() => this.store.phase() !== 'QUESTION');

  protected readonly selectedIndex = computed<CorrectIndex | null>(() => {
    const answer = this.store.currentResult()?.answer;
    return answer?.kind === 'choice' || answer?.kind === 'what-if' ? answer.index : null;
  });

  protected isCorrect(index: number): boolean {
    return this.selectedIndex() !== null && index === this.question()?.correctIndex;
  }

  protected isIncorrect(index: number): boolean {
    const selected = this.selectedIndex();
    return selected !== null && index === selected && index !== this.question()?.correctIndex;
  }

  protected select(index: number): void {
    if (this.locked() || index < 0 || index > 3) {
      return;
    }

    const question = this.question();
    if (question === null) {
      return;
    }

    this.feedback.submit({
      kind: question.kind,
      index: index as CorrectIndex,
    });
  }

  @HostListener('keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (
      event.defaultPrevented || event.isComposing || event.repeat ||
      event.altKey || event.ctrlKey || event.metaKey || this.locked()
    ) {
      return;
    }

    const key = event.key.toUpperCase();
    const letterIndex = OPTION_LABELS.indexOf(key as (typeof OPTION_LABELS)[number]);
    const index = /^[1-4]$/.test(key) ? Number(key) - 1 : letterIndex;
    if (index < 0) {
      return;
    }

    event.preventDefault();
    this.select(index);
  }
}
