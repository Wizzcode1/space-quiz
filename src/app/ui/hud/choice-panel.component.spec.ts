import { TestBed } from '@angular/core/testing';
import type { ChoiceQuestion, WhatIfQuestion } from '../../core/questions/question.model';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { ChoicePanelComponent } from './choice-panel.component';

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

const whatIfQuestion: WhatIfQuestion = {
  id: 'W01',
  kind: 'what-if',
  category: 'earth-moon',
  difficulty: 2,
  prompt: 'Co stanie się z Księżycem?',
  explanation: 'Zmiana prędkości zmieni orbitę.',
  source: 'https://science.nasa.gov/moon/',
  scenario: 'orbit-change',
  options: ['Opcja A', 'Opcja B', 'Opcja C', 'Opcja D'],
  correctIndex: 3,
  theory: 'Prędkość orbitalna zależy od energii. Grawitacja wyznacza trajektorię.',
};

describe('ChoicePanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChoicePanelComponent],
    }).compileComponents();
  });

  it('answers on click, locks the choices and highlights correct and wrong options', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([choiceQuestion]);
    const fixture = TestBed.createComponent(ChoicePanelComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = element.querySelectorAll<HTMLButtonElement>('.answer');

    expect(buttons).toHaveLength(4);
    expect(element.textContent).toContain(choiceQuestion.prompt);
    buttons[0].click();
    await fixture.whenStable();

    expect(store.currentResult()?.answer).toEqual({ kind: 'choice', index: 0 });
    expect(Array.from(buttons).every((button) => button.disabled)).toBe(true);
    expect(buttons[0].classList.contains('incorrect')).toBe(true);
    expect(buttons[1].classList.contains('correct')).toBe(true);
  });

  it.each([
    ['1', 0],
    ['a', 0],
    ['4', 3],
    ['D', 3],
  ])('maps keyboard key %s to choice index %s', async (key, index) => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([choiceQuestion]);
    const fixture = TestBed.createComponent(ChoicePanelComponent);
    await fixture.whenStable();

    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await fixture.whenStable();

    expect(store.currentResult()?.answer).toEqual({ kind: 'choice', index });
  });

  it('uses the what-if answer kind and ignores shortcuts after selection', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([whatIfQuestion]);
    const fixture = TestBed.createComponent(ChoicePanelComponent);
    await fixture.whenStable();

    const title = (fixture.nativeElement as HTMLElement).querySelector('h1')!;
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd' }));
    title.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', ctrlKey: true, bubbles: true }));
    title.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', repeat: true, bubbles: true }));
    expect(store.currentResult()).toBeNull();

    title.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', bubbles: true }));
    title.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
    await fixture.whenStable();

    expect(store.currentResult()?.answer).toEqual({ kind: 'what-if', index: 3 });
    expect(store.results()).toHaveLength(1);
  });
});
