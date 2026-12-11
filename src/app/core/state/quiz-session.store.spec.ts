import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { D01 } from '../data/questions/distance.data';
import {
  DEFAULT_DIFFICULTY_LEVEL,
  type ChoiceQuestion,
  type DifficultyLevel,
  type Question,
  type SpeedQuestion,
  type WhatIfQuestion,
} from '../questions/question.model';
import { QuizSessionStore } from './quiz-session.store';

const choiceQuestion: ChoiceQuestion = {
  id: 'C01',
  kind: 'choice',
  category: 'solar-system',
  difficulty: 1,
  prompt: 'Która planeta jest największa?',
  explanation:
    'Jowisz jest największą planetą Układu Słonecznego. Jego masa przekracza łącznie masę pozostałych planet.',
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
  explanation:
    'Sonda porusza się z prędkością 20 km/s. Ta szybkość pozwala jej badać odległe obiekty.',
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

const whatIfQuestion: WhatIfQuestion = {
  id: 'W01',
  kind: 'what-if',
  category: 'earth-moon',
  difficulty: 1,
  prompt: 'Co stanie się z Księżycem?',
  explanation: 'Sytuacja zmienia ruch Księżyca. Grawitacja nadal decyduje o jego trajektorii.',
  source: 'https://science.nasa.gov/moon/',
  scenario: 'orbit-change',
  options: ['A', 'B', 'C', 'D'],
  correctIndex: 2,
  theory:
    'Zmiana wpływa na prędkość orbitalną. Obiekt nadal podlega grawitacji. Jego nowa orbita zależy od bilansu energii.',
};

const session: readonly Question[] = [
  D01,
  { ...choiceQuestion, id: 'C01' },
  { ...choiceQuestion, id: 'C02' },
  { ...choiceQuestion, id: 'C03' },
  { ...choiceQuestion, id: 'C04' },
];

function createStore(): QuizSessionStore {
  return TestBed.runInInjectionContext(() => new QuizSessionStore());
}

describe('QuizSessionStore', () => {
  it('starts at welcome and creates a five-question session', () => {
    const store = createStore();

    expect(store.phase()).toBe('WELCOME');
    store.startSession(session);

    expect(store.phase()).toBe('QUESTION');
    expect(store.questions()).toEqual(session);
    expect(store.currentIndex()).toBe(0);
    expect(store.currentQuestion()).toBe(D01);
    expect(store.currentDistanceKm()).toBe(D01.scale.minKm);
  });

  it('scores an answer and advances through reveal', () => {
    const store = createStore();
    store.startSession(session);

    store.setDistanceKm(D01.targetKm);
    const result = store.answer({ kind: 'distance', km: D01.targetKm });

    expect(result.score).toBe(1000);
    expect(result.points).toBe(2000);
    expect(store.phase()).toBe('REVEAL');
    expect(store.currentResult()).toBe(result);
    expect(store.results()).toEqual([result]);
    expect(store.totalScore()).toBe(2000);

    store.next();
    expect(store.phase()).toBe('QUESTION');
    expect(store.currentIndex()).toBe(1);
  });

  it('scores every answer kind and totals the results', () => {
    const store = createStore();
    store.startSession([D01, speedQuestion, choiceQuestion, whatIfQuestion]);

    expect(store.answer({ kind: 'distance', km: D01.targetKm }).score).toBe(1000);
    expect(store.currentDistanceKm()).toBe(D01.targetKm);
    store.next();
    expect(store.answer({ kind: 'speed', kmS: 20 }).score).toBe(1000);
    store.next();
    expect(store.answer({ kind: 'choice', index: 1 }).score).toBe(1000);
    store.next();
    expect(store.answer({ kind: 'what-if', index: 0 }).score).toBe(0);

    expect(store.totalScore()).toBe(6000);
  });

  it.each([
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 4],
  ] as const)('multiplies points on difficulty %i by x%i', (difficulty, multiplier) => {
    const store = createStore();
    store.setSelectedDifficulty(difficulty as DifficultyLevel);
    store.startSession([D01, choiceQuestion]);

    expect(store.sessionDifficulty()).toBe(difficulty);
    expect(store.scoreMultiplier()).toBe(multiplier);
    expect(store.maxRoundPoints()).toBe(1000 * multiplier);

    const halfway = store.answer({ kind: 'distance', km: D01.targetKm * 2 });
    expect(halfway.points).toBe(halfway.score * multiplier);
    store.next();
    expect(store.answer({ kind: 'choice', index: 1 }).points).toBe(1000 * multiplier);
    expect(store.totalScore()).toBe((halfway.score + 1000) * multiplier);
  });

  it('keeps the multiplier of the started session when the menu selection changes', () => {
    const store = createStore();
    store.startSession([choiceQuestion], 4);
    store.setSelectedDifficulty(1);

    expect(store.answer({ kind: 'choice', index: 1 }).points).toBe(4000);
  });

  it('tracks and clamps speed controls for speed questions', () => {
    const store = createStore();
    store.startSession([speedQuestion]);

    expect(store.currentSpeedKmS()).toBe(speedQuestion.scale.minKmS);
    expect(store.selectedSpeedUnit()).toBe(speedQuestion.defaultUnit);

    store.setSpeedKmS(1_000);
    expect(store.currentSpeedKmS()).toBe(speedQuestion.scale.maxKmS);

    store.setSelectedSpeedUnit('percent_c');
    expect(store.selectedSpeedUnit()).toBe('percent_c');

    const result = store.answer({ kind: 'speed', kmS: store.currentSpeedKmS() });
    expect(result.answer).toEqual({ kind: 'speed', kmS: speedQuestion.scale.maxKmS });
  });

  it('finishes only after revealing the final question', () => {
    const store = createStore();
    store.startSession([choiceQuestion]);

    expect(() => store.finish()).toThrow();
    store.answer({ kind: 'choice', index: 1 });
    store.finish();

    expect(store.phase()).toBe('SUMMARY');
    expect(store.totalScore()).toBe(2000);
  });

  it('rejects actions in invalid phases and mismatched answer kinds', () => {
    const store = createStore();

    expect(() => store.answer({ kind: 'choice', index: 0 })).toThrow();
    store.startSession(session);
    expect(() => store.answer({ kind: 'choice', index: 0 })).toThrow(TypeError);
    expect(() => store.setDistanceKm(Number.NaN)).toThrow(RangeError);
    expect(() => store.next()).toThrow();
  });

  it('returns to the menu and clears all session state while keeping selected difficulty', () => {
    const store = createStore();
    expect(store.selectedDifficulty()).toBe(DEFAULT_DIFFICULTY_LEVEL);

    store.setSelectedDifficulty(4);
    store.startSession(session);
    expect(store.selectedDifficulty()).toBe(4);
    store.answer({ kind: 'distance', km: D01.targetKm });

    store.backToMenu();

    expect(store.phase()).toBe('WELCOME');
    expect(store.questions()).toEqual([]);
    expect(store.currentIndex()).toBe(0);
    expect(store.results()).toEqual([]);
    expect(store.totalScore()).toBe(0);
    expect(store.currentSpeedKmS()).toBe(0);
    expect(store.selectedSpeedUnit()).toBe('km_s');
    expect(store.selectedDifficulty()).toBe(4);
  });

  it('preserves selected difficulty across replay sessions and rejects invalid levels', () => {
    const store = createStore();
    store.setSelectedDifficulty(3);
    store.startSession([choiceQuestion]);
    store.answer({ kind: 'choice', index: 1 });
    store.finish();

    store.startSession([whatIfQuestion]);
    expect(store.selectedDifficulty()).toBe(3);

    expect(() => store.setSelectedDifficulty(0 as DifficultyLevel)).toThrow(RangeError);
    expect(() => store.setSelectedDifficulty(5 as DifficultyLevel)).toThrow(RangeError);
  });
});
