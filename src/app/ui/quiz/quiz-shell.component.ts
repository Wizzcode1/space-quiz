import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { QUIZ_SESSION_LENGTH, QuizSessionStore } from '../../core/state/quiz-session.store';
import { ChoiceMode } from '../../engine/modes/choice-mode';
import { DistanceMode } from '../../engine/modes/distance-mode';
import { SpeedMode } from '../../engine/modes/speed-mode';
import type { RoundMode } from '../../engine/modes/round-mode.interface';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';
import { ChoicePanelComponent } from '../hud/choice-panel.component';
import { DistanceHudComponent } from '../hud/distance-hud.component';
import { SpeedHudComponent } from '../hud/speed-hud.component';
import { WhatIfHudComponent } from '../hud/what-if-hud.component';
import { RevealPanelComponent } from '../reveal/reveal-panel.component';

@Component({
  selector: 'app-quiz-shell',
  imports: [
    SpaceCanvasComponent,
    ChoicePanelComponent,
    DistanceHudComponent,
    SpeedHudComponent,
    WhatIfHudComponent,
    RevealPanelComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './quiz-shell.component.html',
  styleUrl: './quiz-shell.component.scss',
})
export class QuizShellComponent {
  private readonly store = inject(QuizSessionStore);

  protected readonly currentQuestions = computed(() => {
    const question = this.store.currentQuestion();
    return question === null ? [] : [question];
  });

  protected readonly progressLabel = computed(
    () => `${this.store.currentIndex() + 1} / ${QUIZ_SESSION_LENGTH}`,
  );

  protected readonly progressPercent = computed(
    () => ((this.store.currentIndex() + 1) / QUIZ_SESSION_LENGTH) * 100,
  );

  protected readonly totalScore = this.store.totalScore;
  protected readonly revealing = computed(() => this.store.phase() === 'REVEAL');
  protected readonly answerAnnouncement = computed(() => {
    const result = this.store.currentResult();
    const question = this.store.currentQuestion();
    if (!result || !question || !this.revealing()) {
      return '';
    }

    const score = `Wynik odpowiedzi: ${result.points} na ${this.store.maxRoundPoints()} punktów.`;
    const answer = result.answer;
    if (
      (question.kind === 'choice' || question.kind === 'what-if') &&
      (answer.kind === 'choice' || answer.kind === 'what-if')
    ) {
      const correct = question.options[question.correctIndex];
      return answer.index === question.correctIndex
        ? `Poprawna odpowiedź. ${score}`
        : `Niepoprawna odpowiedź. Poprawna to: ${correct}. ${score}`;
    }
    return score;
  });

  protected readonly roundMode = computed<RoundMode | null>(() => {
    const question = this.store.currentQuestion();
    switch (question?.kind) {
      case 'distance':
        return new DistanceMode(question, question.scale.minKm);
      case 'speed':
        return new SpeedMode(question);
      case 'choice':
        return new ChoiceMode(question);
      default:
        return null;
    }
  });

  protected readonly speedTimeCompressionLabel = computed(() => {
    const mode = this.roundMode();
    return mode instanceof SpeedMode ? mode.timeCompressionLabel : '';
  });

  protected exitGame(): void {
    if (window.confirm('Czy na pewno chcesz zakończyć quiz i wrócić do menu?')) {
      this.store.backToMenu();
    }
  }
}
