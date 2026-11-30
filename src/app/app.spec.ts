import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { QuizSessionStore } from './core/state/quiz-session.store';
import type { RoundMode } from './engine/modes/round-mode.interface';
import { SpaceCanvasComponent } from './ui/canvas/space-canvas.component';
import { QuizShellComponent } from './ui/quiz/quiz-shell.component';
import { WelcomeScreenComponent } from './ui/welcome/welcome-screen.component';

@Component({
  selector: 'app-space-canvas',
  template: '',
})
class SpaceCanvasStub {
  readonly idle = input(false);
  readonly mode = input<RoundMode | null>(null);
}

describe('App', () => {
  beforeEach(async () => {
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
      .compileComponents();
  });

  it('starts the game from the welcome screen and switches to reveal', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(QuizSessionStore);

    expect(compiled.querySelector('app-welcome-screen')).toBeTruthy();
    expect(store.phase()).toBe('WELCOME');
    compiled.querySelector<HTMLButtonElement>('app-welcome-screen button')!.click();
    await fixture.whenStable();

    expect(compiled.querySelector('app-quiz-shell')).toBeTruthy();
    expect(compiled.querySelector('app-space-canvas')).toBeTruthy();
    expect(compiled.querySelector('app-distance-hud')?.textContent).toContain('Księżyc');
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();

    compiled.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('REVEAL');
    expect(compiled.querySelector('[role="dialog"]')?.textContent).toContain('Twój strzał');

    compiled.querySelector<HTMLButtonElement>('.again')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('SUMMARY');
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
    expect(compiled.querySelector('app-summary-screen')).toBeTruthy();
    expect(compiled.querySelector('app-summary-screen')?.textContent).toContain('1000');

    compiled.querySelector<HTMLButtonElement>('.replay')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('QUESTION');

    compiled.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();
    compiled.querySelector<HTMLButtonElement>('.again')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('SUMMARY');

    compiled.querySelector<HTMLButtonElement>('.menu')!.click();
    await fixture.whenStable();
    expect(store.phase()).toBe('WELCOME');
  });
});
