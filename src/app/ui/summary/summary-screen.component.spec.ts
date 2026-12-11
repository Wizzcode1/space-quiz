import { TestBed } from '@angular/core/testing';
import { D01 } from '../../core/data/questions/distance.data';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { SCORE_STORAGE_KEY } from '../../core/storage/score-storage';
import { SummaryScreenComponent } from './summary-screen.component';

describe('SummaryScreenComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({ matches: true }),
    );
    await TestBed.configureTestingModule({
      imports: [SummaryScreenComponent],
    }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the final score with the difficulty multiplier, result details and a new record', async () => {
    finishSession(true, 5);
    const fixture = TestBed.createComponent(SummaryScreenComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.total strong')?.textContent?.trim()).toBe('10000');
    expect(element.querySelector('#summary-score')?.textContent).toContain(
      '10000 na 10000 punktów. Poziom Odkrywca, mnożnik ×2.',
    );
    expect(element.querySelector('.multiplier')?.textContent?.trim()).toBe('×2');
    expect(element.textContent).toContain('Nowy rekord poziomu!');
    expect(element.textContent).toContain(D01.prompt);
    expect(element.querySelectorAll('.results li')).toHaveLength(5);
    expect(element.textContent).toContain('2000 pkt');
    expect(element.textContent).toContain('1,0× idealnie');

    const stored = JSON.parse(localStorage.getItem(SCORE_STORAGE_KEY)!) as {
      bestScores: Record<string, number>;
      sessions: { score: number; difficulty: number; questionIds: string[] }[];
    };
    expect(stored.bestScores).toEqual({ 1: 0, 2: 10000, 3: 0, 4: 0 });
    expect(stored.sessions).toHaveLength(1);
    expect(stored.sessions[0]?.score).toBe(10000);
    expect(stored.sessions[0]?.difficulty).toBe(2);
    expect(stored.sessions[0]?.questionIds).toEqual(['D01', 'D02', 'D03', 'D04', 'D05']);
  });

  it('compares the result only with the record of the played difficulty', async () => {
    localStorage.setItem(
      SCORE_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        bestScores: { 1: 5000, 2: 0, 3: 0, 4: 0 },
        sessions: [{ score: 5000, difficulty: 1, questionIds: ['C01'] }],
      }),
    );
    TestBed.inject(QuizSessionStore).setSelectedDifficulty(3);
    finishSession(false);
    const fixture = TestBed.createComponent(SummaryScreenComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Nowy rekord poziomu!');
    const stored = JSON.parse(localStorage.getItem(SCORE_STORAGE_KEY)!) as {
      bestScores: Record<string, number>;
    };
    expect(stored.bestScores['1']).toBe(5000);
    expect(stored.bestScores['3']).toBeGreaterThan(0);
  });

  it('emits replay and menu actions', async () => {
    finishSession(false);
    const fixture = TestBed.createComponent(SummaryScreenComponent);
    await fixture.whenStable();
    const replay = vi.fn();
    const menu = vi.fn();
    fixture.componentInstance.replay.subscribe(replay);
    fixture.componentInstance.menu.subscribe(menu);
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.replay')!.click();
    element.querySelector<HTMLButtonElement>('.menu')!.click();

    expect(replay).toHaveBeenCalledOnce();
    expect(menu).toHaveBeenCalledOnce();
  });

  function finishSession(exact: boolean, count = 1): void {
    const store = TestBed.inject(QuizSessionStore);
    const questions = Array.from({ length: count }, (_, index) => ({
      ...D01,
      id: `D0${index + 1}`,
    }));
    store.startSession(questions);
    for (let index = 0; index < count; index += 1) {
      store.answer({
        kind: 'distance',
        km: exact ? D01.targetKm : D01.targetKm * 2,
      });
      if (index < count - 1) {
        store.next();
      }
    }
    store.finish();
  }
});
