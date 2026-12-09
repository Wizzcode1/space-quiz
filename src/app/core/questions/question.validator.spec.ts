import { describe, expect, it } from 'vitest';
import {
  type ChoiceQuestion,
  type DistanceQuestion,
  type SpeedQuestion,
  type WhatIfQuestion,
} from './question.model';
import { validateQuestion, validateQuestionBank } from './question.validator';

const body = {
  id: 'earth',
  name: 'Ziemia',
  kind: 'planet' as const,
  radiusKm: 6_371,
};

const base = {
  category: 'earth-moon' as const,
  difficulty: 1 as const,
  prompt: 'Jak duży jest dystans?',
  explanation: 'Pierwsza ciekawostka. Druga ciekawostka.',
  source: 'https://science.nasa.gov/example',
};

const distance: DistanceQuestion = {
  ...base,
  difficulty: 2,
  id: 'D01',
  kind: 'distance',
  bodies: [body, { ...body, id: 'moon', name: 'Księżyc', kind: 'moon' }],
  targetKm: 384_400,
  scale: { minKm: 15_000, maxKm: 5_000_000 },
  defaultUnit: 'thousand_km',
};

const speed: SpeedQuestion = {
  ...base,
  difficulty: 2,
  id: 'S01',
  kind: 'speed',
  preset: 'linear-flyby',
  subject: body,
  targetKmS: 7.7,
  scale: { minKmS: 1, maxKmS: 100 },
  defaultUnit: 'km_s',
};

const choice: ChoiceQuestion = {
  ...base,
  id: 'C01',
  kind: 'choice',
  options: ['Jeden', 'Dwa', 'Trzy', 'Cztery'],
  correctIndex: 0,
};

const whatIf: WhatIfQuestion = {
  ...base,
  id: 'W01',
  kind: 'what-if',
  scenario: 'orbit-change',
  options: ['Jeden', 'Dwa', 'Trzy', 'Cztery'],
  correctIndex: 3,
  theory: 'Pierwsze zdanie. Drugie zdanie. Trzecie zdanie.',
};

describe('validateQuestion', () => {
  it('accepts every valid question kind', () => {
    expect(validateQuestion(distance)).toBe(true);
    expect(validateQuestion(speed)).toBe(true);
    expect(validateQuestion(choice)).toBe(true);
    expect(validateQuestion(whatIf)).toBe(true);
  });

  it('forbids difficulty 1 for distance and speed while allowing levels 2–4 and level 1 choice/what-if', () => {
    expect(validateQuestion({ ...distance, difficulty: 1 })).toBe(false);
    expect(validateQuestion({ ...speed, difficulty: 1 })).toBe(false);
    expect(validateQuestion({ ...distance, difficulty: 2 })).toBe(true);
    expect(validateQuestion({ ...distance, difficulty: 3 })).toBe(true);
    expect(validateQuestion({ ...distance, difficulty: 4 })).toBe(true);
    expect(validateQuestion({ ...speed, difficulty: 2 })).toBe(true);
    expect(validateQuestion({ ...speed, difficulty: 3 })).toBe(true);
    expect(validateQuestion({ ...speed, difficulty: 4 })).toBe(true);
    expect(validateQuestion({ ...choice, difficulty: 1 })).toBe(true);
    expect(validateQuestion({ ...choice, difficulty: 4 })).toBe(true);
    expect(validateQuestion({ ...whatIf, difficulty: 1 })).toBe(true);
    expect(validateQuestion({ ...whatIf, difficulty: 4 })).toBe(true);
  });

  it('requires an ID prefix that matches the question kind', () => {
    expect(validateQuestion({ ...distance, id: 'S01' })).toBe(false);
    expect(validateQuestion({ ...choice, id: 'C-no-number' })).toBe(false);
    expect(validateQuestion({ ...whatIf, id: 'W25' })).toBe(true);
  });

  it('requires valid numeric targets inside their scales', () => {
    expect(
      validateQuestion({
        ...distance,
        targetKm: distance.scale.maxKm + 1,
      }),
    ).toBe(false);
    expect(
      validateQuestion({
        ...speed,
        scale: { minKmS: 20, maxKmS: 10 },
      }),
    ).toBe(false);
    expect(
      validateQuestion({
        ...speed,
        targetKmS: speed.scale.minKmS,
      }),
    ).toBe(true);
  });

  it('requires exactly four options and an in-range correct index', () => {
    expect(validateQuestion({ ...choice, options: ['A', 'B', 'C'] })).toBe(false);
    expect(validateQuestion({ ...choice, correctIndex: -1 })).toBe(false);
    expect(validateQuestion({ ...choice, correctIndex: 1.5 })).toBe(false);
  });

  it('enforces explanation and theory sentence counts', () => {
    expect(validateQuestion({ ...choice, explanation: 'Jedno zdanie.' })).toBe(false);
    expect(
      validateQuestion({
        ...choice,
        explanation: 'Jedno. Dwa. Trzy. Cztery.',
      }),
    ).toBe(false);
    expect(
      validateQuestion({
        ...whatIf,
        theory: 'Jedno. Dwa.',
      }),
    ).toBe(false);
    expect(
      validateQuestion({
        ...whatIf,
        theory: 'Jedno. Dwa. Trzy. Cztery. Pięć.',
      }),
    ).toBe(true);
    expect(
      validateQuestion({
        ...choice,
        explanation: 'Odległość to 4.5 mln km. To bardzo dużo!',
      }),
    ).toBe(true);
    expect(validateQuestion({ ...choice, source: 'NASA' })).toBe(true);
  });

  it('validates rotating-body radius and scenario preset variants', () => {
    expect(
      validateQuestion({
        ...speed,
        preset: 'rotating-body',
        subject: { id: 'mystery', name: 'Obiekt', kind: 'planet' },
      }),
    ).toBe(false);
    expect(
      validateQuestion({
        ...whatIf,
        scenario: 'binary-merger',
        params: { variant: 'ns-ns' },
      }),
    ).toBe(true);
    expect(
      validateQuestion({
        ...whatIf,
        scenario: 'binary-merger',
        params: { variant: 'unsupported-variant' },
      }),
    ).toBe(false);
  });
});

describe('validateQuestionBank', () => {
  it('accepts a valid bank and an empty bank', () => {
    expect(validateQuestionBank([distance, speed, choice, whatIf])).toBe(true);
    expect(validateQuestionBank([])).toBe(true);
  });

  it('rejects duplicate IDs and invalid entries', () => {
    expect(validateQuestionBank([distance, { ...distance, prompt: 'Inne pytanie' }])).toBe(false);
    expect(validateQuestionBank([choice, { ...whatIf, theory: 'Krótko.' }])).toBe(false);
    expect(validateQuestionBank({ questions: [choice] })).toBe(false);
  });
});
