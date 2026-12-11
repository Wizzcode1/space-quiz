import { Component, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { CHOICE_QUESTIONS } from './core/data/questions/choice.data';
import { DISTANCE_QUESTIONS } from './core/data/questions/distance.data';
import { QuestionBankLoader } from './core/data/questions/question-bank.loader';
import { SPEED_QUESTIONS } from './core/data/questions/speed.data';
import { WHAT_IF_QUESTIONS } from './core/data/questions/what-if.data';
import { QuizSessionStore, QUIZ_SESSION_LENGTH } from './core/state/quiz-session.store';
import type { RoundMode } from './engine/modes/round-mode.interface';
import { SpaceCanvasComponent } from './ui/canvas/space-canvas.component';
import { WhatIfHudComponent } from './ui/hud/what-if-hud.component';
import { QuizShellComponent } from './ui/quiz/quiz-shell.component';
import { WelcomeScreenComponent } from './ui/welcome/welcome-screen.component';

@Component({
  selector: 'app-space-canvas',
  template: '',
})
class SpaceCanvasStub {
  readonly idle = input(false);
  readonly mode = input<RoundMode | null>(null);
  readonly initialized = output<RoundMode>();
}

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .overrideComponent(WelcomeScreenComponent, {
        remove: { imports: [SpaceCanvasComponent] },
        add: { imports: [SpaceCanvasStub] },
      })
      .overrideComponent(QuizShellComponent, {
        remove: { imports: [SpaceCanvasComponent] },
        add: { imports: [SpaceCanvasStub] },
      })
      .overrideComponent(WhatIfHudComponent, {
        remove: { imports: [SpaceCanvasComponent] },
        add: { imports: [SpaceCanvasStub] },
      })
      .compileComponents();
  });

  it('runs a full 5-round session from welcome through summary and replay', async () => {
    const questions = [
      DISTANCE_QUESTIONS[0],
      SPEED_QUESTIONS[0],
      CHOICE_QUESTIONS[0],
      WHAT_IF_QUESTIONS[0],
      DISTANCE_QUESTIONS[1],
    ];
    const pickSessionSpy = vi
      .spyOn(TestBed.inject(QuestionBankLoader), 'pickSession')
      .mockReturnValue(questions);
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(QuizSessionStore);

    expect(compiled.querySelector('app-welcome-screen')).toBeTruthy();
    expect(store.phase()).toBe('WELCOME');
    expect(store.selectedDifficulty()).toBe(2);
    expect(document.activeElement).toBe(compiled.querySelector('#welcome-title'));
    const difficultyRadios = compiled.querySelectorAll<HTMLInputElement>(
      '.difficulty-option input[type="radio"]',
    );
    expect(difficultyRadios).toHaveLength(4);
    expect(difficultyRadios[1].checked).toBe(true);
    difficultyRadios[2].click();
    await fixture.whenStable();
    expect(store.selectedDifficulty()).toBe(3);

    const sound = compiled.querySelector<HTMLInputElement>('.sound input')!;
    expect(sound.checked).toBe(false);
    sound.click();
    expect(sound.checked).toBe(true);
    compiled.querySelector<HTMLButtonElement>('app-welcome-screen button')!.click();
    await fixture.whenStable();
    expect(pickSessionSpy).toHaveBeenLastCalledWith(expect.any(Number), [], 3);

    expect(store.phase()).toBe('QUESTION');
    expect(store.questions()).toHaveLength(QUIZ_SESSION_LENGTH);
    expect(compiled.querySelector('app-quiz-shell')).toBeTruthy();
    for (let round = 0; round < QUIZ_SESSION_LENGTH; round += 1) {
      expect(store.currentIndex()).toBe(round);
      expect(compiled.textContent).toContain(`${round + 1} / ${QUIZ_SESSION_LENGTH}`);

      const skipButton = compiled.querySelector<HTMLButtonElement>('.skip');
      if (skipButton !== null) {
        expect(document.activeElement).toBe(skipButton);
        skipButton.click();
        await fixture.whenStable();
      }

      const title = compiled.querySelector('.question-stage h1')!;
      const live = compiled.querySelector('[aria-live="polite"]')!;
      expect(document.activeElement).toBe(title);
      expect(live.textContent?.trim()).toBe('');
      const form = compiled.querySelector('form');
      if (form) {
        form.requestSubmit();
      } else {
        title.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
      }
      await fixture.whenStable();

      expect(store.phase()).toBe('REVEAL');
      expect(document.activeElement).toBe(compiled.querySelector('#round-result-title'));
      expect(live.textContent).toContain(
        `${store.currentResult()?.points} na ${store.maxRoundPoints()} punktów`,
      );
      expect(store.maxRoundPoints()).toBe(3000);
      if (!skipButton) {
        expect(title.closest('[inert]')).not.toBeNull();
      }

      const nextButton = compiled.querySelector<HTMLButtonElement>('.next')!;
      expect(nextButton.textContent?.trim()).toBe(
        round === QUIZ_SESSION_LENGTH - 1 ? 'Wynik' : 'Dalej',
      );
      nextButton.click();
      await fixture.whenStable();
    }

    expect(store.phase()).toBe('SUMMARY');
    expect(document.activeElement).toBe(compiled.querySelector('#summary-title'));
    expect(compiled.querySelector('#round-result-title')).toBeNull();
    expect(compiled.querySelector('app-summary-screen')).toBeTruthy();
    expect(compiled.querySelector('app-summary-screen')?.textContent).toContain('/ 15000');
    expect(compiled.querySelectorAll('app-summary-screen .results li')).toHaveLength(
      QUIZ_SESSION_LENGTH,
    );

    compiled.querySelector<HTMLButtonElement>('.replay')!.click();
    await fixture.whenStable();
    expect(pickSessionSpy).toHaveBeenLastCalledWith(
      expect.any(Number),
      questions.map(({ id }) => id),
      3,
    );
    expect(store.phase()).toBe('QUESTION');
    expect(store.questions()).toHaveLength(QUIZ_SESSION_LENGTH);
    expect(store.currentIndex()).toBe(0);

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    compiled.querySelector<HTMLButtonElement>('.exit')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('WELCOME');
    expect(store.selectedDifficulty()).toBe(3);
    expect(document.activeElement).toBe(compiled.querySelector('#welcome-title'));
    expect(compiled.querySelector<HTMLInputElement>('.sound input')?.checked).toBe(true);
    expect(
      compiled.querySelectorAll<HTMLInputElement>('.difficulty-option input[type="radio"]')[2]
        ?.checked,
    ).toBe(true);
  });
});
