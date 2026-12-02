import { TestBed } from '@angular/core/testing';
import { D01, DISTANCE_QUESTIONS } from '../../core/data/questions/distance.data';
import { QuizSessionStore } from '../../core/state/quiz-session.store';
import { DistanceHudComponent } from './distance-hud.component';

describe('DistanceHudComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DistanceHudComponent],
    }).compileComponents();
  });

  it('shows km, thousand_km and earth_diameters options for Earth–Moon', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([D01]);
    const fixture = TestBed.createComponent(DistanceHudComponent);
    await fixture.whenStable();

    const labels = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLLabelElement>('.unit'),
    ).map((label) => label.textContent?.trim());

    expect(labels).toEqual(['km', 'tys. km', 'średnice Ziemi']);
  });

  it('offers astronomical units and light years for deep-space distance questions', async () => {
    const andromeda = DISTANCE_QUESTIONS.find((q) => q.id === 'D19')!;
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([andromeda]);
    const fixture = TestBed.createComponent(DistanceHudComponent);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const labels = Array.from(element.querySelectorAll<HTMLLabelElement>('.unit')).map((label) =>
      label.textContent?.trim(),
    );

    expect(labels).toEqual(['mln km', 'j.a.', 'lś']);
    expect(element.querySelector('.readout')?.textContent).toContain('lś');
  });

  it('blocks invalid text and submits a valid decimal through the native form', async () => {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([D01]);
    const fixture = TestBed.createComponent(DistanceHudComponent);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector<HTMLInputElement>('.value-input')!;
    const form = element.querySelector<HTMLFormElement>('form')!;

    input.focus();
    input.value = 'nie wiem';
    input.dispatchEvent(new Event('input'));
    input.blur();
    await fixture.whenStable();
    form.requestSubmit();
    expect(store.phase()).toBe('QUESTION');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.value).toBe('nie wiem');

    input.focus();
    input.value = '384400,5';
    input.dispatchEvent(new Event('input'));
    form.requestSubmit();
    expect(store.currentResult()?.answer).toEqual({ kind: 'distance', km: 384400.5 });
  });
});
