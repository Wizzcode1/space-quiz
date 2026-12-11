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
    expect(element.textContent).toContain('do 10000 pkt');
    expect(element.textContent).toContain('Mnożnik ×2 za poziom');
  });

  it('reads and displays the stored best score of the selected difficulty', async () => {
    localStorage.setItem(
      SCORE_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        bestScores: { 1: 3100, 2: 4200, 3: 0, 4: 0 },
        sessions: [{ score: 4200, difficulty: 2, questionIds: ['q1'] }],
      }),
    );

    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.record')?.textContent).toContain('Odkrywca');
    expect(element.querySelector('output')?.textContent).toContain('4200 pkt');

    element.querySelectorAll<HTMLInputElement>('.difficulty-option input')[0].click();
    await fixture.whenStable();
    expect(element.querySelector('.record')?.textContent).toContain('Kadet');
    expect(element.querySelector('output')?.textContent).toContain('3100 pkt');
    expect(element.textContent).toContain('do 5000 pkt');

    element.querySelectorAll<HTMLInputElement>('.difficulty-option input')[3].click();
    await fixture.whenStable();
    expect(element.querySelector('output')?.textContent).toContain('0 pkt');
    expect(element.textContent).toContain('do 20000 pkt');
  });

  it('shows score multiplier badges for harder levels', async () => {
    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    await fixture.whenStable();

    const options = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.difficulty-option'),
    );
    expect(options.map((option) => option.querySelector('.bonus')?.textContent?.trim())).toEqual([
      undefined,
      '×2',
      '×3',
      '×4',
    ]);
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

  it('renders a difficulty radiogroup with avatar, difficulty label and meter per level', async () => {
    const store = TestBed.inject(QuizSessionStore);
    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const radiogroup = element.querySelector<HTMLElement>('[role="radiogroup"]')!;
    expect(radiogroup).toBeTruthy();

    const options = Array.from(radiogroup.querySelectorAll<HTMLLabelElement>('.difficulty-option'));
    const text = (option: HTMLElement, selector: string) =>
      option.querySelector(selector)?.textContent?.trim();
    expect(options.map((option) => text(option, '.name'))).toEqual([
      'Kadet',
      'Odkrywca',
      'Ekspert',
      'Astrofizyk',
    ]);
    expect(options.map((option) => text(option, '.level'))).toEqual([
      'Łatwy',
      'Średni',
      'Trudny',
      'Ekstremalny',
    ]);
    expect(options.map((option) => option.querySelector('img')?.getAttribute('src'))).toEqual([
      'images/avatars/kadet.png',
      'images/avatars/odkrywca.png',
      'images/avatars/ekspert.png',
      'images/avatars/astrofizyk.png',
    ]);
    expect(options.map((option) => option.querySelectorAll('.meter i.on').length)).toEqual([
      1, 2, 3, 4,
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

  it('exposes the level name and difficulty label as accessible name and description', async () => {
    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    await fixture.whenStable();

    const radio = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '.difficulty-option input',
    )!;
    const labelledBy = radio.getAttribute('aria-labelledby')!;
    const describedBy = radio.getAttribute('aria-describedby')!;
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector(`#${labelledBy}`)?.textContent?.trim()).toBe('Kadet');
    expect(root.querySelector(`#${describedBy}`)?.textContent?.trim()).toBe('Łatwy');
  });

  it('describes the selected difficulty in a live region', async () => {
    const fixture = TestBed.createComponent(WelcomeScreenComponent);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const description = element.querySelector<HTMLElement>('.description')!;
    const radios = Array.from(
      element.querySelectorAll<HTMLInputElement>('.difficulty-option input'),
    );
    expect(description.getAttribute('aria-live')).toBe('polite');
    expect(description.textContent).toContain('najwyżej jedno zadanie');

    radios[0].click();
    await fixture.whenStable();
    expect(description.textContent).toContain('Wyłącznie pytania wyboru i scenariusze');

    radios[3].click();
    await fixture.whenStable();
    expect(description.textContent).toContain('Relatywistyka');
  });
});
