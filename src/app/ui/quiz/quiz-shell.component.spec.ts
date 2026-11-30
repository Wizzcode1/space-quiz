import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { D01 } from '../../core/data/questions/distance.data';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { ChoiceMode } from '../../engine/modes/choice-mode';
import type { RoundMode } from '../../engine/modes/round-mode.interface';
import type { ChoiceQuestion, SpeedQuestion } from '../../core/questions/question.model';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';
import { QuizShellComponent } from './quiz-shell.component';

@Component({
  selector: 'app-space-canvas',
  template: '',
})
class SpaceCanvasStub {
  readonly idle = input(false);
  readonly mode = input<RoundMode | null>(null);
}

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
  subject: {
    id: 'probe',
    name: 'Sonda',
    kind: 'probe',
  },
  targetKmS: 20,
  scale: { minKmS: 1, maxKmS: 100 },
  defaultUnit: 'km_s',
};

describe('QuizShellComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuizShellComponent],
    })
      .overrideComponent(QuizShellComponent, {
        remove: { imports: [SpaceCanvasComponent] },
        add: { imports: [SpaceCanvasStub] },
      })
      .compileComponents();
  });

  it('shows session progress, score and the active question HUD', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([D01]);

    const fixture = TestBed.createComponent(QuizShellComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('1 / 5');
    expect(element.textContent).toContain('0 pkt');
    expect(element.textContent).toContain(D01.prompt);
    expect(element.querySelector('app-space-canvas')).toBeTruthy();

    store.answer({ kind: 'distance', km: D01.targetKm });
    await fixture.whenStable();
    expect(element.textContent).toContain('1000 pkt');
  });

  it('replaces the canvas mode when the question changes', async () => {
    const store = TestBed.inject(QuizSessionStore);
    const secondQuestion = { ...D01, id: 'D02' };
    store.startSession([D01, secondQuestion]);
    const fixture = TestBed.createComponent(QuizShellComponent);
    await fixture.whenStable();

    const firstCanvas = fixture.debugElement.query(
      (candidate) => candidate.componentInstance instanceof SpaceCanvasStub,
    ).componentInstance as SpaceCanvasStub;
    const firstMode = firstCanvas.mode();

    store.answer({ kind: 'distance', km: D01.targetKm });
    store.next();
    await fixture.whenStable();

    const secondCanvas = fixture.debugElement.query(
      (candidate) => candidate.componentInstance instanceof SpaceCanvasStub,
    ).componentInstance as SpaceCanvasStub;
    expect(secondCanvas.mode()).not.toBe(firstMode);
  });

  it('uses the choice panel for choice questions', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([choiceQuestion]);
    const fixture = TestBed.createComponent(QuizShellComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('app-choice-panel')).toBeTruthy();
    expect(element.querySelector('app-space-canvas')).toBeTruthy();
    const canvas = fixture.debugElement.query(
      (candidate) => candidate.componentInstance instanceof SpaceCanvasStub,
    ).componentInstance as SpaceCanvasStub;
    expect(canvas.mode()).toBeInstanceOf(ChoiceMode);
    expect(element.textContent).toContain(choiceQuestion.prompt);
    expect(element.querySelectorAll('.answer')).toHaveLength(4);
  });

  it('uses the speed HUD and its preset time compression', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([speedQuestion]);
    const fixture = TestBed.createComponent(QuizShellComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('app-speed-hud')).toBeTruthy();
    expect(element.textContent).toContain(speedQuestion.prompt);
    expect(element.textContent).toContain('Kompresja czasu: 1 s =');
  });

  it('returns to the menu only after exit confirmation', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([D01]);
    const fixture = TestBed.createComponent(QuizShellComponent);
    await fixture.whenStable();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);

    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.exit')!.click();
    expect(store.phase()).toBe('QUESTION');

    confirm.mockReturnValue(true);
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.exit')!.click();
    expect(store.phase()).toBe('WELCOME');
  });
});
