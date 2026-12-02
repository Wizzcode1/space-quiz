import { Component, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { WhatIfQuestion } from '../../core/questions/question.model';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import type { RoundMode } from '../../engine/modes/round-mode.interface';
import { ScenarioMode } from '../../engine/modes/scenario-mode';
import { SpaceCanvasComponent } from '../canvas/space-canvas.component';
import { WhatIfHudComponent } from './what-if-hud.component';

@Component({
  selector: 'app-space-canvas',
  template: '',
})
class SpaceCanvasStub {
  readonly mode = input<RoundMode | null>(null);
  readonly initialized = output<RoundMode>();
}

const question: WhatIfQuestion = {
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
  theory: 'Prędkość orbitalna zależy od energii.',
};

describe('WhatIfHudComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatIfHudComponent],
    })
      .overrideComponent(WhatIfHudComponent, {
        remove: { imports: [SpaceCanvasComponent] },
        add: { imports: [SpaceCanvasStub] },
      })
      .compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('plays setup, accepts a choice, plays outcome and reveals the theory', async () => {
    const playSetup = vi.spyOn(ScenarioMode.prototype, 'playSetup').mockResolvedValue();
    const playOutcome = vi.spyOn(ScenarioMode.prototype, 'playOutcome').mockResolvedValue();
    const fixture = createFixture();
    initializeCanvas(fixture);

    await fixture.whenStable();
    expect(playSetup).toHaveBeenCalledOnce();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Co się stanie?');
    expect(document.activeElement).toBe(element(fixture).querySelector('app-choice-panel h1'));

    element(fixture).querySelector<HTMLButtonElement>('.answer')!.click();
    await fixture.whenStable();

    expect(playOutcome).toHaveBeenCalledOnce();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Teoria');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Powtórz animację');
  });

  it('skips directly to the answer and reveal without playing the animation outcome', async () => {
    const playSetup = vi
      .spyOn(ScenarioMode.prototype, 'playSetup')
      .mockImplementation(() => new Promise<void>(() => undefined));
    const playOutcome = vi.spyOn(ScenarioMode.prototype, 'playOutcome').mockResolvedValue();
    const skip = vi.spyOn(ScenarioMode.prototype, 'skip').mockImplementation(() => undefined);
    const fixture = createFixture();
    initializeCanvas(fixture);

    element(fixture).querySelector<HTMLButtonElement>('.skip')!.click();
    await fixture.whenStable();
    element(fixture).querySelector<HTMLButtonElement>('.answer')!.click();
    await fixture.whenStable();

    expect(playSetup).toHaveBeenCalledOnce();
    expect(skip).toHaveBeenCalledOnce();
    expect(playOutcome).not.toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Teoria');
  });

  it('recreates the scenario when the reveal animation is replayed', async () => {
    vi.spyOn(ScenarioMode.prototype, 'playSetup').mockResolvedValue();
    vi.spyOn(ScenarioMode.prototype, 'playOutcome').mockResolvedValue();
    const fixture = createFixture();
    const firstMode = initializeCanvas(fixture);
    await fixture.whenStable();
    element(fixture).querySelector<HTMLButtonElement>('.answer')!.click();
    await fixture.whenStable();

    element(fixture).querySelector<HTMLButtonElement>('.replay')!.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(element(fixture).querySelector('.skip'));
    const secondMode = initializeCanvas(fixture);
    await fixture.whenStable();

    expect(secondMode).not.toBe(firstMode);
    expect(ScenarioMode.prototype.playSetup).toHaveBeenCalledTimes(2);
    expect(ScenarioMode.prototype.playOutcome).toHaveBeenCalledTimes(2);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Teoria');
    expect(document.activeElement).toBe(element(fixture).querySelector('#round-result-title'));
  });

  function createFixture() {
    TestBed.inject(QuizSessionStore).startSession([question]);
    return TestBed.createComponent(WhatIfHudComponent);
  }

  function initializeCanvas(fixture: ReturnType<typeof createFixture>): ScenarioMode {
    fixture.detectChanges();
    const canvas = fixture.debugElement.query(
      (candidate) => candidate.componentInstance instanceof SpaceCanvasStub,
    ).componentInstance as SpaceCanvasStub;
    const mode = canvas.mode();
    if (!(mode instanceof ScenarioMode)) {
      throw new Error('Expected scenario mode');
    }
    canvas.initialized.emit(mode);
    return mode;
  }

  function element(fixture: ReturnType<typeof createFixture>): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }
});
