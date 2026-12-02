import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { SpeedQuestion } from '../../core/questions/question.model';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { SpeedHudComponent } from './speed-hud.component';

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
  scale: { minKmS: 0.01, maxKmS: 1_000 },
  defaultUnit: 'km_s',
};

describe('SpeedHudComponent', () => {
  let fixture: ComponentFixture<SpeedHudComponent>;
  let store: QuizSessionStore;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpeedHudComponent],
    }).compileComponents();

    store = TestBed.inject(QuizSessionStore);
    store.startSession([speedQuestion]);
    fixture = TestBed.createComponent(SpeedHudComponent);
    fixture.componentRef.setInput('timeCompressionLabel', '1 s = 1 h');
    await fixture.whenStable();
  });

  it('shows the prompt, live speed, and time compression', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain(speedQuestion.prompt);
    expect(element.textContent).toContain('0,01 km/s');
    expect(element.textContent).toContain('1 s = 1 h');
  });

  it('switches units and converts numeric input to km/s', async () => {
    const element = fixture.nativeElement as HTMLElement;
    const unitRadios = element.querySelectorAll<HTMLInputElement>('.unit input');
    expect(unitRadios[1].checked).toBe(true);
    unitRadios[0].click();
    await fixture.whenStable();

    expect(store.selectedSpeedUnit()).toBe('km_h');

    const input = element.querySelector<HTMLInputElement>('.value-input')!;
    input.value = '7200';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(store.currentSpeedKmS()).toBeCloseTo(2);
    expect(element.querySelector('.readout')?.textContent).toContain('7');
  });

  it('submits the current speed and locks the controls on reveal', async () => {
    store.setSpeedKmS(speedQuestion.targetKmS);
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.submit')!.click();
    await fixture.whenStable();

    expect(store.phase()).toBe('REVEAL');
    expect(store.currentResult()?.answer).toEqual({ kind: 'speed', kmS: speedQuestion.targetKmS });
    expect(element.querySelector<HTMLInputElement>('.value-input')?.disabled).toBe(true);
    expect(element.querySelector<HTMLButtonElement>('.submit')?.disabled).toBe(true);
  });
});
