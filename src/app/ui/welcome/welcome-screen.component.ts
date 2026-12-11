import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { MAX_ROUND_SCORE } from '../../core/math/scoring';
import {
  DIFFICULTY_NAMES,
  DIFFICULTY_SCORE_MULTIPLIERS,
  type DifficultyLevel,
} from '../../core/questions/question.model';
import { QUIZ_SESSION_LENGTH, QuizSessionStore } from '../../core/state/quiz-session.store';
import { ScoreStorage } from '../../core/storage/score-storage';
import { AnswerFeedback } from '../answer-feedback.service';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';
import { FocusOnEnterDirective } from '../focus-on-enter.directive';
import { DifficultySelectorComponent } from './difficulty-selector.component';

@Component({
  selector: 'app-welcome-screen',
  imports: [SpaceCanvasComponent, FocusOnEnterDirective, DifficultySelectorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './welcome-screen.component.html',
  styleUrl: './welcome-screen.component.scss',
})
export class WelcomeScreenComponent {
  readonly questionCount = input<number | null>(null);
  readonly start = output<void>();

  private readonly session = inject(QuizSessionStore);
  protected readonly feedback = inject(AnswerFeedback);
  private readonly bestScores = new ScoreStorage().bestScores;
  protected readonly selectedDifficulty = this.session.selectedDifficulty;
  protected readonly difficultyName = computed(() => DIFFICULTY_NAMES[this.selectedDifficulty()]);
  protected readonly scoreMultiplier = computed(
    () => DIFFICULTY_SCORE_MULTIPLIERS[this.selectedDifficulty()],
  );
  protected readonly maxScore = computed(
    () => QUIZ_SESSION_LENGTH * MAX_ROUND_SCORE * this.scoreMultiplier(),
  );
  protected readonly bestScore = computed(() => this.bestScores[this.selectedDifficulty()]);

  protected selectDifficulty(level: DifficultyLevel): void {
    this.session.setSelectedDifficulty(level);
  }

  protected startGame(): void {
    this.start.emit();
  }
}
