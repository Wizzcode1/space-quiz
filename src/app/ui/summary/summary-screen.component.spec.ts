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

  it('shows the final score, result details and a new record', async () => {
    finishSession(true, 5);
    const fixture = TestBed.createComponent(SummaryScreenComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.total strong')?.textContent?.trim()).toBe('5000');
    expect(element.querySelector('#summary-score')?.textContent).toContain('5000 na 5000 punktów');
    expect(element.textContent).toContain('Nowy rekord!');
    expect(element.textContent).toContain(D01.prompt);
    expect(element.querySelectorAll('.results li')).toHaveLength(5);
    expect(element.textContent).toContain('1000 pkt');
    expect(element.textContent).toContain('1,0× idealnie');

    const stored = JSON.parse(localStorage.getItem(SCORE_STORAGE_KEY)!) as {
      bestScore: number;
      sessions: { score: number; questionIds: string[] }[];
    };
    expect(stored.bestScore).toBe(5000);
    expect(stored.sessions).toHaveLength(1);
    expect(stored.sessions[0]?.score).toBe(5000);
    expect(stored.sessions[0]?.questionIds).toEqual(['D01', 'D02', 'D03', 'D04', 'D05']);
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
