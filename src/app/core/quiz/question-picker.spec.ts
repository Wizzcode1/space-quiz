import { describe, expect, it } from 'vitest';
import {
  type BodyRef,
  type ChoiceQuestion,
  type DistanceQuestion,
  type Question,
  type QuestionKind,
  type SpeedQuestion,
  type WhatIfQuestion,
} from '../questions/question.model';
import { DIFFICULTY_RAMP, pickQuestions, shuffleQuestionOptions } from './question-picker';
import { mulberry32 } from './rng';

const body: BodyRef = {
  id: 'earth',
  name: 'Ziemia',
  kind: 'planet',
  radiusKm: 6_371,
};

const prefixes: Readonly<Record<QuestionKind, string>> = {
  distance: 'D',
  speed: 'S',
  choice: 'C',
  'what-if': 'W',
};

function createBank(): Question[] {
  const questions: Question[] = [];
  for (const difficulty of [1, 2, 3] as const) {
    for (const kind of ['distance', 'speed', 'choice', 'what-if'] as const) {
      for (let index = 1; index <= 3; index += 1) {
        questions.push(createQuestion(kind, difficulty, `${prefixes[kind]}${difficulty}${index}`));
      }
    }
  }
  return questions;
}

function createQuestion(kind: QuestionKind, difficulty: 1 | 2 | 3, id: string): Question {
  const base = {
    id,
    difficulty,
    category: 'earth-moon' as const,
    prompt: `Pytanie ${id}?`,
    explanation: 'Pierwsze zdanie. Drugie zdanie.',
    source: 'https://science.nasa.gov/',
  };

  switch (kind) {
    case 'distance':
      return {
        ...base,
        kind,
        bodies: [body, { ...body, id: 'moon', name: 'Księżyc', kind: 'moon' }],
        targetKm: 384_400,
        scale: { minKm: 15_000, maxKm: 5_000_000 },
        defaultUnit: 'km',
      } satisfies DistanceQuestion;
    case 'speed':
      return {
        ...base,
        kind,
        preset: 'linear-flyby',
        subject: body,
        targetKmS: 20,
        scale: { minKmS: 1, maxKmS: 100 },
        defaultUnit: 'km_s',
      } satisfies SpeedQuestion;
    case 'choice':
      return {
        ...base,
        kind,
        options: ['A', 'B', 'C', 'D'],
        correctIndex: 2,
      } satisfies ChoiceQuestion;
    case 'what-if':
      return {
        ...base,
        kind,
        scenario: 'orbit-change',
        options: ['A', 'B', 'C', 'D'],
        correctIndex: 1,
        theory: 'Pierwsze zdanie. Drugie zdanie. Trzecie zdanie.',
      } satisfies WhatIfQuestion;
  }
}

describe('pickQuestions', () => {
  const bank = createBank();

  it('is deterministic for a fixed seed', () => {
    expect(pickQuestions(bank, 73)).toEqual(pickQuestions(bank, 73));
    expect(pickQuestions(bank, 73)).not.toEqual(pickQuestions(bank, 74));
  });

  it('satisfies every session constraint across 1000 draws', () => {
    for (let seed = 0; seed < 1_000; seed += 1) {
      const picked = pickQuestions(bank, seed, ['D11', 'W22']);
      const kindCounts = new Map<QuestionKind, number>();

      expect(picked).toHaveLength(DIFFICULTY_RAMP.length);
      expect(picked.map((question) => question.difficulty)).toEqual(DIFFICULTY_RAMP);
      expect(new Set(picked.map((question) => question.id)).size).toBe(5);
      expect(picked.some((question) => question.kind === 'what-if')).toBe(true);
      expect(picked.every((question) => !['D11', 'W22'].includes(question.id))).toBe(true);

      for (const question of picked) {
        const count = (kindCounts.get(question.kind) ?? 0) + 1;
        kindCounts.set(question.kind, count);
        expect(count).toBeLessThanOrEqual(2);
      }
    }
  });

  it('accepts object options and history IDs from previous sessions', () => {
    const historyIds = ['D11', 'W12'];

    const picked = pickQuestions(bank, { seed: 19, historyIds });

    expect(picked).toHaveLength(5);
    expect(picked.every((question) => !historyIds.includes(question.id))).toBe(true);
  });

  it('throws when the bank cannot meet all constraints', () => {
    const withoutWhatIf = bank.filter((question) => question.kind !== 'what-if');
    const withoutDifficultyThree = bank.filter((question) => question.difficulty !== 3);

    expect(() => pickQuestions(withoutWhatIf, 1)).toThrow(RangeError);
    expect(() => pickQuestions(withoutDifficultyThree, 1)).toThrow(RangeError);
  });
});

describe('shuffleQuestionOptions', () => {
  it('remaps the correct index without mutating the question', () => {
    const question = createQuestion('choice', 1, 'C01');
    if (question.kind !== 'choice') {
      throw new TypeError('Expected a choice question');
    }
    const shuffled = shuffleQuestionOptions(question, mulberry32(8));

    expect(shuffled.options).not.toEqual(question.options);
    expect(shuffled.options[shuffled.correctIndex]).toBe(question.options[question.correctIndex]);
    expect(question.options).toEqual(['A', 'B', 'C', 'D']);
    expect(question.correctIndex).toBe(2);
  });

  it('leaves numeric questions unchanged', () => {
    const question = createQuestion('distance', 1, 'D01');

    expect(shuffleQuestionOptions(question, mulberry32(8))).toBe(question);
  });
});
