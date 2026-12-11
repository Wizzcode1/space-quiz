import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  type OnDestroy,
  output,
  signal,
  type AfterViewInit,
} from '@angular/core';
import { formatNumber } from '../../core/math/unit-converter';
import { DIFFICULTY_NAMES } from '../../core/questions/question.model';
import type { QuizResult } from '../../core/state/quiz-session.store';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { ScoreStorage } from '../../core/storage/score-storage';
import { FocusOnEnterDirective } from '../focus-on-enter.directive';

interface SummaryRow {
  readonly index: number;
  readonly prompt: string;
  readonly result: QuizResult;
  readonly marker: string;
  readonly detail: string;
}

@Component({
  selector: 'app-summary-screen',
  imports: [FocusOnEnterDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './summary-screen.component.html',
  styleUrl: './summary-screen.component.scss',
})
export class SummaryScreenComponent implements AfterViewInit, OnDestroy {
  readonly replay = output<void>();
  readonly menu = output<void>();

  private readonly store = inject(QuizSessionStore);
  private readonly storage = new ScoreStorage();
  private animationFrame: number | null = null;

  protected readonly totalScore = this.store.totalScore;
  protected readonly displayedScore = signal(0);
  protected readonly isNewRecord = signal(false);
  protected readonly bestScore = signal(0);
  protected readonly difficultyName = computed(
    () => DIFFICULTY_NAMES[this.store.sessionDifficulty()],
  );
  protected readonly scoreMultiplier = this.store.scoreMultiplier;
  protected readonly maxScore = computed(
    () => this.store.results().length * this.store.maxRoundPoints(),
  );

  protected readonly rows = computed<readonly SummaryRow[]>(() => {
    const questions = this.store.questions();
    return this.store.results().map((result, index) => {
      const correct = result.score > 0;
      return {
        index,
        prompt: questions[index]?.prompt ?? result.questionId,
        result,
        marker: result.scoring === null ? (correct ? '✓' : '✗') : '·',
        detail: this.describeResult(result),
      };
    });
  });

  constructor() {
    const questionIds = this.store.questions().map((question) => question.id);
    const difficulty = this.store.sessionDifficulty();
    this.isNewRecord.set(this.storage.save(this.totalScore(), questionIds, difficulty));
    this.bestScore.set(this.storage.getBestScore(difficulty));
  }

  ngAfterViewInit(): void {
    const target = this.totalScore();
    if (
      target === 0 ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      this.displayedScore.set(target);
      return;
    }

    const startedAt = performance.now();
    const durationMs = 900;
    const animate = (timestamp: number): void => {
      const progress = Math.min(1, (timestamp - startedAt) / durationMs);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      this.displayedScore.set(Math.round(target * easedProgress));
      this.animationFrame =
        progress < 1 ? requestAnimationFrame(animate) : null;
    };
    this.animationFrame = requestAnimationFrame(animate);
  }

  ngOnDestroy(): void {
    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame);
    }
  }

  protected playAgain(): void {
    this.replay.emit();
  }

  protected backToMenu(): void {
    this.menu.emit();
  }

  private describeResult(result: QuizResult): string {
    if (result.scoring === null) {
      return `${result.points} pkt`;
    }

    const multiplier = formatNumber(result.scoring.errorMultiplier, 1, 1);
    const direction =
      result.scoring.direction === 'exact'
        ? 'idealnie'
        : result.scoring.direction === 'too_far'
          ? 'za daleko'
          : 'za blisko';
    return `${result.points} pkt · ${multiplier}× ${direction}`;
  }
}
