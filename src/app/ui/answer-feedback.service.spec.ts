import { TestBed } from '@angular/core/testing';
import { D01 } from '../core/data/questions/distance.data';
import { QuizSessionStore } from '../core/state/quiz-session.store';
import { AnswerFeedback } from './answer-feedback.service';

describe('AnswerFeedback', () => {
  const answer = { kind: 'distance', km: D01.targetKm } as const;
  const originalVibrate = Object.getOwnPropertyDescriptor(navigator, 'vibrate');

  function setVibrate(vibrate: typeof navigator.vibrate | undefined): void {
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrate });
  }

  function setup() {
    const store = TestBed.inject(QuizSessionStore);
    store.startSession([D01]);
    return { store, feedback: TestBed.inject(AnswerFeedback) };
  }

  afterEach(() => {
    if (originalVibrate) {
      Object.defineProperty(navigator, 'vibrate', originalVibrate);
    } else {
      Reflect.deleteProperty(navigator, 'vibrate');
    }
    vi.unstubAllGlobals();
  });

  it('vibrates once per accepted answer without creating audio by default', () => {
    const vibrate = vi.fn(() => true);
    setVibrate(vibrate);
    const createAudio = vi.fn();
    vi.stubGlobal('AudioContext', class { constructor() { createAudio(); } });
    const { store, feedback } = setup();

    feedback.submit(answer);
    feedback.submit(answer);
    expect(store.results()).toHaveLength(1);
    expect(vibrate).toHaveBeenCalledExactlyOnceWith(35);
    expect(feedback.soundEnabled()).toBe(false);
    expect(createAudio).not.toHaveBeenCalled();
  });

  it('plays a short tone when enabled and does not play after muting', () => {
    setVibrate(undefined);
    const tone = {
      frequency: { value: 0 },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    vi.stubGlobal('AudioContext', class {
      readonly state = 'running';
      readonly currentTime = 0;
      readonly destination = {};
      readonly createOscillator = () => tone;
      readonly createGain = () => ({
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      });
      readonly close = async () => undefined;
    });
    const { store, feedback } = setup();
    feedback.setSoundEnabled(true);
    feedback.submit(answer);
    expect(tone.start).toHaveBeenCalledExactlyOnceWith(0);
    expect(tone.stop).toHaveBeenCalledExactlyOnceWith(0.16);

    store.startSession([D01]);
    feedback.setSoundEnabled(false);
    feedback.submit(answer);
    expect(tone.start).toHaveBeenCalledTimes(1);
    expect(store.phase()).toBe('REVEAL');
  });

  it('keeps the result when browser feedback is unavailable or throws', () => {
    setVibrate(() => { throw new Error('Vibration not allowed'); });
    vi.stubGlobal('AudioContext', undefined);
    const { store, feedback } = setup();

    feedback.setSoundEnabled(true);
    expect(() => feedback.submit(answer)).not.toThrow();
    expect(store.phase()).toBe('REVEAL');
  });
});
