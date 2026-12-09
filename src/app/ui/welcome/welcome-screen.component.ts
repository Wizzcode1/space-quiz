import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import {
  DIFFICULTY_LEVELS,
  DIFFICULTY_NAMES,
  type DifficultyLevel,
} from '../../core/questions/question.model';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { ScoreStorage } from '../../core/storage/score-storage';
import { AnswerFeedback } from '../answer-feedback.service';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';
import { FocusOnEnterDirective } from '../focus-on-enter.directive';

interface DifficultyOption {
  readonly level: DifficultyLevel;
  readonly name: string;
}

const DIFFICULTY_OPTIONS: readonly DifficultyOption[] = DIFFICULTY_LEVELS.map((level) => ({
  level,
  name: DIFFICULTY_NAMES[level],
}));

@Component({
  selector: 'app-welcome-screen',
  imports: [SpaceCanvasComponent, FocusOnEnterDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './welcome-screen.component.html',
  styleUrl: './welcome-screen.component.scss',
})
export class WelcomeScreenComponent {
  readonly questionCount = input<number | null>(null);
  readonly start = output<void>();

  private readonly session = inject(QuizSessionStore);
  protected readonly feedback = inject(AnswerFeedback);
  protected readonly bestScore = signal(new ScoreStorage().getBestScore());
  protected readonly difficultyOptions = DIFFICULTY_OPTIONS;
  protected readonly selectedDifficulty = this.session.selectedDifficulty;

  protected selectDifficulty(level: DifficultyLevel): void {
    this.session.setSelectedDifficulty(level);
  }

  protected startGame(): void {
    this.start.emit();
  }
}
