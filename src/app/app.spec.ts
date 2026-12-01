import { Component, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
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
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(QuizSessionStore);

    expect(compiled.querySelector('app-welcome-screen')).toBeTruthy();
    expect(store.phase()).toBe('WELCOME');
    compiled.querySelector<HTMLButtonElement>('app-welcome-screen button')!.click();
    await fixture.whenStable();

    expect(store.phase()).toBe('QUESTION');
    expect(store.questions()).toHaveLength(QUIZ_SESSION_LENGTH);
    expect(compiled.querySelector('app-quiz-shell')).toBeTruthy();

    for (let round = 0; round < QUIZ_SESSION_LENGTH; round += 1) {
      expect(store.currentIndex()).toBe(round);
      expect(compiled.textContent).toContain(`${round + 1} / ${QUIZ_SESSION_LENGTH}`);

      const skipButton = compiled.querySelector<HTMLButtonElement>('.skip');
      if (skipButton !== null) {
        skipButton.click();
        await fixture.whenStable();
      }

      const submitButton = compiled.querySelector<HTMLButtonElement>('.submit');
      const answerButton = compiled.querySelector<HTMLButtonElement>('.answer');
      (submitButton ?? answerButton)!.click();
      await fixture.whenStable();

      expect(store.phase()).toBe('REVEAL');
      expect(compiled.querySelector('[role="dialog"]')).toBeTruthy();

      const nextButton = compiled.querySelector<HTMLButtonElement>('.next')!;
      expect(nextButton.textContent?.trim()).toBe(
        round === QUIZ_SESSION_LENGTH - 1 ? 'Wynik' : 'Dalej',
      );
      nextButton.click();
      await fixture.whenStable();
    }

    expect(store.phase()).toBe('SUMMARY');
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
    expect(compiled.querySelector('app-summary-screen')).toBeTruthy();
    expect(compiled.querySelector('app-summary-screen')?.textContent).toContain('5000');
    expect(compiled.querySelectorAll('app-summary-screen .results li')).toHaveLength(
      QUIZ_SESSION_LENGTH,
    );

    compiled.querySelector<HTMLButtonElement>('.replay')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('QUESTION');
    expect(store.questions()).toHaveLength(QUIZ_SESSION_LENGTH);
    expect(store.currentIndex()).toBe(0);

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    compiled.querySelector<HTMLButtonElement>('.exit')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('WELCOME');
  });
});
