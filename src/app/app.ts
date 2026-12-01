import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { pickSessionQuestions } from './core/data/questions/question-bank';
import { QuizSessionStore } from './core/state/quiz-session.store';
import { ScoreStorage } from './core/storage/score-storage';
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
    const historyIds = new ScoreStorage().getHistoryIds();
    const seed = (Date.now() ^ Math.floor(Math.random() * 0x1_0000_0000)) >>> 0;
    this.session.startSession(pickSessionQuestions(seed, historyIds));
  }

  protected backToMenu(): void {
    this.session.backToMenu();
  }
}
