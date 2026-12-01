import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { ScoreStorage } from '../../core/storage/score-storage';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';

@Component({
  selector: 'app-welcome-screen',
  imports: [SpaceCanvasComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './welcome-screen.component.html',
  styleUrl: './welcome-screen.component.scss',
})
export class WelcomeScreenComponent {
  readonly questionCount = input<number | null>(null);
  readonly start = output<void>();

  protected readonly bestScore = signal(new ScoreStorage().getBestScore());

  protected startGame(): void {
    this.start.emit();
  }
}
