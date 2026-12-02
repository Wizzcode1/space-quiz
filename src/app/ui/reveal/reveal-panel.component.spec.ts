import { TestBed } from '@angular/core/testing';
import { D01 } from '../../core/data/questions/distance.data';
import type {
  ChoiceQuestion,
  SpeedQuestion,
  WhatIfQuestion,
} from '../../core/questions/question.model';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { RevealPanelComponent } from './reveal-panel.component';

const choiceQuestion: ChoiceQuestion = {
  id: 'C01',
  kind: 'choice',
  category: 'solar-system',
  difficulty: 1,
  prompt: 'Która planeta jest największa?',
  explanation: 'Jowisz jest największą planetą.',
  source: 'https://science.nasa.gov/jupiter/',
  options: ['Mars', 'Jowisz', 'Wenus', 'Merkury'],
  correctIndex: 1,
};

const speedQuestion: SpeedQuestion = {
  id: 'S01',
  kind: 'speed',
  category: 'exploration',
  difficulty: 1,
  prompt: 'Jak szybko porusza się sonda?',
  explanation: 'Sonda porusza się z prędkością 20 km/s.',
  source: 'https://science.nasa.gov/',
  preset: 'linear-flyby',
  subject: { id: 'probe', name: 'Sonda', kind: 'probe' },
  targetKmS: 20,
  scale: { minKmS: 1, maxKmS: 100 },
  defaultUnit: 'km_s',
};

const whatIfQuestion: WhatIfQuestion = {
  id: 'W01',
  kind: 'what-if',
  category: 'earth-moon',
  difficulty: 2,
  prompt: 'Co stanie się z Księżycem?',
  explanation: 'Nowa prędkość zmienia orbitę Księżyca.',
  source: 'https://science.nasa.gov/moon/',
  scenario: 'orbit-change',
  options: ['Opcja A', 'Opcja B', 'Opcja C', 'Opcja D'],
  correctIndex: 3,
  theory:
    'Prędkość orbitalna zależy od energii. Grawitacja wyznacza trajektorię. Zmiana energii daje nową orbitę.',
};

describe('RevealPanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RevealPanelComponent],
    }).compileComponents();
  });

  it('shows a distance comparison, explanation and source', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([D01]);
    const fixture = TestBed.createComponent(RevealPanelComponent);

    store.answer({ kind: 'distance', km: D01.targetKm });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Twój strzał');
    expect(element.textContent).toContain('384\u00a0400 km');
    expect(element.textContent).toContain('Trafiłeś idealnie!');
    expect(element.textContent).toContain(D01.explanation);
    expect(element.querySelector<HTMLAnchorElement>('.source')?.href).toBe(D01.source);
    expect(element.querySelector<HTMLButtonElement>('.next')?.textContent?.trim()).toBe('Wynik');
  });

  it('shows speed values and direction-specific feedback', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([speedQuestion]);
    const fixture = TestBed.createComponent(RevealPanelComponent);

    store.answer({ kind: 'speed', kmS: 10 });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('10 km/s');
    expect(element.textContent).toContain('20 km/s');
    expect(element.textContent).toContain('Za wolno');
    expect(element.textContent).toContain('Obiekt: Sonda');
  });

  it('shows selected and correct options for choice questions', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([choiceQuestion]);
    const fixture = TestBed.createComponent(RevealPanelComponent);

    store.answer({ kind: 'choice', index: 0 });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Niepoprawna odpowiedź');
    expect(element.textContent).toContain('A. Mars');
    expect(element.textContent).toContain('B. Jowisz');
  });

  it('adds a theory card for what-if questions', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([whatIfQuestion]);
    const fixture = TestBed.createComponent(RevealPanelComponent);

    store.answer({ kind: 'what-if', index: whatIfQuestion.correctIndex });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.theory')?.textContent).toContain('Teoria');
    expect(element.querySelector('.theory')?.textContent).toContain(whatIfQuestion.theory);
  });

  it('moves focus to the start of the result, without claiming to be modal', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([choiceQuestion]);
    const fixture = TestBed.createComponent(RevealPanelComponent);

    store.answer({ kind: 'choice', index: 0 });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(document.activeElement).toBe(element.querySelector('#round-result-title'));
    expect(element.querySelector('.panel')?.hasAttribute('aria-modal')).toBe(false);
  });

  it('advances normally and finishes after the final question', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([choiceQuestion, { ...choiceQuestion, id: 'C02' }]);
    const fixture = TestBed.createComponent(RevealPanelComponent);
    const element = fixture.nativeElement as HTMLElement;

    store.answer({ kind: 'choice', index: choiceQuestion.correctIndex });
    await fixture.whenStable();
    expect(element.querySelector<HTMLButtonElement>('.next')?.textContent).toContain('Dalej');

    element.querySelector<HTMLButtonElement>('.next')!.click();
    expect(store.phase()).toBe('QUESTION');
    expect(store.currentIndex()).toBe(1);

    store.answer({ kind: 'choice', index: choiceQuestion.correctIndex });
    await fixture.whenStable();
    element.querySelector<HTMLButtonElement>('.next')!.click();
    expect(store.phase()).toBe('SUMMARY');
  });
});
