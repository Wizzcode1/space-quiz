import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { D01 } from './core/data/questions/distance.data';
import { QuizSessionStore } from './core/state/quiz-session.store';
import { QuizShellComponent } from './ui/quiz/quiz-shell.component';
import { SummaryScreenComponent } from './ui/summary/summary-screen.component';
import { WelcomeScreenComponent } from './ui/welcome/welcome-screen.component';

@Component({
  imports: [WelcomeScreenComponent, QuizShellComponent, SummaryScreenComponent],
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly session = inject(QuizSessionStore);

  protected startGame(): void {
    this.session.startSession([D01]);
  }

  protected backToMenu(): void {
    this.session.backToMenu();
  }
}
