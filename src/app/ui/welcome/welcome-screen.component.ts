import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { ScoreStorage } from '../../core/storage/score-storage';
import { AnswerFeedback } from '../answer-feedback.service';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';
import { FocusOnEnterDirective } from '../focus-on-enter.directive';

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

  protected readonly feedback = inject(AnswerFeedback);
  protected readonly bestScore = signal(new ScoreStorage().getBestScore());

  protected startGame(): void {
    this.start.emit();
  }
}
