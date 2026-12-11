import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { QuestionBankLoader } from './core/data/questions/question-bank.loader';
import { QuizSessionStore } from './core/state/quiz-session.store';
import { SCORE_HISTORY_LIMIT, ScoreStorage } from './core/storage/score-storage';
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
  protected readonly questionBank = inject(QuestionBankLoader);

  constructor() {
    void this.questionBank.preload();
  }

  protected startGame(): void {
    const difficulty = this.session.selectedDifficulty();
    const historyIds = new ScoreStorage().getRecentQuestionIds(SCORE_HISTORY_LIMIT, difficulty);
    const seed = (Date.now() ^ Math.floor(Math.random() * 0x1_0000_0000)) >>> 0;
    const picked = this.questionBank.pickSession(seed, historyIds, difficulty);
    if (picked instanceof Promise) {
      void picked.then((questions) => this.session.startSession(questions, difficulty));
      return;
    }
    this.session.startSession(picked, difficulty);
  }

  protected backToMenu(): void {
    this.session.backToMenu();
  }
}
