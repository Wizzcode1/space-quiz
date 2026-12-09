import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { SCORE_STORAGE_KEY } from '../../core/storage/score-storage';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';
import { WelcomeScreenComponent } from './welcome-screen.component';

@Component({
  selector: 'app-space-canvas',
  template: '',
})
class SpaceCanvasStub {
  readonly idle = input(false);
}

describe('WelcomeScreenComponent', () => {
  afterEach(() => localStorage.clear());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WelcomeScreenComponent],
    })
      .overrideComponent(WelcomeScreenComponent, {
        remove: { imports: [SpaceCanvasComponent] },
        add: { imports: [SpaceCanvasStub] },
      })
      .compileComponents();
  });

  it('shows the rules and an idle canvas', async () => {
    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const canvas = fixture.debugElement.query(
      (candidate) => candidate.componentInstance instanceof SpaceCanvasStub,
    ).componentInstance as SpaceCanvasStub;

    expect(canvas.idle()).toBe(true);
    expect(element.textContent).toContain('5 pytań');
    expect(element.textContent).toContain('4 typy zadań');
    expect(element.textContent).toContain('5000 pkt');
  });

  it('reads and displays the stored best score', async () => {
    localStorage.setItem(
      SCORE_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        bestScore: 4200,
        sessions: [{ score: 4200, questionIds: ['q1'] }],
      }),
    );

    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('output')?.textContent).toContain(
      '4200 pkt',
    );
  });

  it('emits when Start is pressed', async () => {
    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    const start = vi.fn();
    fixture.componentInstance.start.subscribe(start);
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button')!.click();

    expect(start).toHaveBeenCalledOnce();
  });

  it('displays the dynamic question bank count when provided', async () => {
    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    fixture.componentRef.setInput('questionCount', 142);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('142 pytań w bazie');
  });

  it('renders a difficulty radiogroup with only the 4 level names and updates store selection', async () => {
    const store = TestBed.inject(QuizSessionStore);
    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const radiogroup = element.querySelector<HTMLElement>('[role="radiogroup"]')!;
    expect(radiogroup).toBeTruthy();

    const options = Array.from(radiogroup.querySelectorAll<HTMLLabelElement>('.difficulty-option'));
    expect(options.map((option) => option.textContent?.trim())).toEqual([
      'Kadet',
      'Odkrywca',
      'Ekspert',
      'Astrofizyk',
    ]);

    const radios = options.map((option) => option.querySelector<HTMLInputElement>('input')!);
    expect(radios.map((radio) => radio.checked)).toEqual([false, true, false, false]);
    expect(options[1].classList.contains('active')).toBe(true);

    radios[3].click();
    await fixture.whenStable();

    expect(store.selectedDifficulty()).toBe(4);
    expect(radios.map((radio) => radio.checked)).toEqual([false, false, false, true]);
    expect(options[3].classList.contains('active')).toBe(true);
  });
});
