import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DIFFICULTY_LEVEL,
  DIFFICULTY_LEVELS,
  type BodyRef,
  type ChoiceQuestion,
  type DifficultyLevel,
  type DistanceQuestion,
  type Question,
  type QuestionKind,
  type SpeedQuestion,
  type WhatIfQuestion,
} from '../questions/question.model';
import {
  MAX_NUMERIC_QUESTIONS_BY_DIFFICULTY,
  MIN_CHOICE_OR_WHAT_IF_COUNT,
  SESSION_QUESTION_COUNT,
  pickQuestions,
  shuffleQuestionOptions,
} from './question-picker';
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

function createBank(perPoolCount = 6): Question[] {
  const questions: Question[] = [];
  for (const difficulty of DIFFICULTY_LEVELS) {
    for (const kind of ['distance', 'speed', 'choice', 'what-if'] as const) {
      for (let index = 1; index <= perPoolCount; index += 1) {
        questions.push(createQuestion(kind, difficulty, `${prefixes[kind]}${difficulty}${index}`));
      }
    }
  }
  return questions;
}

function createQuestion(kind: QuestionKind, difficulty: DifficultyLevel, id: string): Question {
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

  it('is deterministic for a fixed seed and defaults to level 2 (Odkrywca)', () => {
    const first = pickQuestions(bank, 73);
    const second = pickQuestions(bank, 73);
    const viaOptions = pickQuestions(bank, { seed: 73 });
    const viaLegacyOrder = pickQuestions(bank, [], 73);

    expect(first).toEqual(second);
    expect(first).toEqual(viaOptions);
    expect(first).toEqual(viaLegacyOrder);
    expect(first.every((question) => question.difficulty === DEFAULT_DIFFICULTY_LEVEL)).toBe(true);
    expect(pickQuestions(bank, 73)).not.toEqual(pickQuestions(bank, 74));
  });

  for (const difficulty of DIFFICULTY_LEVELS) {
    it(`satisfies all session constraints across 1000 deterministic draws for level ${difficulty}`, () => {
      const excluded = [`C${difficulty}1`, `W${difficulty}1`];
      const maxNumeric = MAX_NUMERIC_QUESTIONS_BY_DIFFICULTY[difficulty];
      let observedMaxNumeric = 0;

      for (let seed = 0; seed < 1_000; seed += 1) {
        const picked = pickQuestions(bank, { seed, difficulty, excludedIds: excluded });
        let whatIfCount = 0;
        let choiceOrWhatIfCount = 0;
        let numericCount = 0;

        expect(picked).toHaveLength(SESSION_QUESTION_COUNT);
        expect(new Set(picked.map((question) => question.id)).size).toBe(SESSION_QUESTION_COUNT);

        for (const question of picked) {
          expect(question.difficulty).toBe(difficulty);
          expect(excluded.includes(question.id)).toBe(false);

          if (question.kind === 'what-if') {
            whatIfCount += 1;
            choiceOrWhatIfCount += 1;
          } else if (question.kind === 'choice') {
            choiceOrWhatIfCount += 1;
          } else {
            numericCount += 1;
          }
        }

        expect(whatIfCount).toBeGreaterThanOrEqual(1);
        expect(choiceOrWhatIfCount).toBeGreaterThanOrEqual(MIN_CHOICE_OR_WHAT_IF_COUNT);
        expect(numericCount).toBeLessThanOrEqual(maxNumeric);
        if (difficulty === 1) {
          expect(numericCount).toBe(0);
        }
        observedMaxNumeric = Math.max(observedMaxNumeric, numericCount);
      }

      expect(observedMaxNumeric).toBe(maxNumeric);
    });
  }

  it('accepts object options and history IDs from previous sessions', () => {
    const historyIds = ['D21', 'W22', 'C23'];

    const picked = pickQuestions(bank, { seed: 19, difficulty: 2, historyIds });

    expect(picked).toHaveLength(SESSION_QUESTION_COUNT);
    expect(picked.every((question) => question.difficulty === 2)).toBe(true);
    expect(picked.every((question) => !historyIds.includes(question.id))).toBe(true);
  });

  it('throws when the bank cannot meet level, what-if, or numeric cap constraints', () => {
    const withoutWhatIf = bank.filter((question) => question.kind !== 'what-if');
    const withoutLevelFour = bank.filter((question) => question.difficulty !== 4);
    const levelTwoTooFewChoiceWhatIf = [
      createQuestion('distance', 2, 'D201'),
      createQuestion('distance', 2, 'D202'),
      createQuestion('speed', 2, 'S201'),
      createQuestion('choice', 2, 'C201'),
      createQuestion('choice', 2, 'C202'),
      createQuestion('what-if', 2, 'W201'),
    ];
    const levelThreeTooFewChoiceWhatIf = [
      createQuestion('distance', 3, 'D301'),
      createQuestion('distance', 3, 'D302'),
      createQuestion('speed', 3, 'S301'),
      createQuestion('choice', 3, 'C301'),
      createQuestion('what-if', 3, 'W301'),
    ];

    expect(() => pickQuestions(withoutWhatIf, 1)).toThrow(RangeError);
    expect(() => pickQuestions(withoutLevelFour, { seed: 1, difficulty: 4 })).toThrow(RangeError);
    expect(() => pickQuestions(levelTwoTooFewChoiceWhatIf, { seed: 1, difficulty: 2 })).toThrow(
      RangeError,
    );
    expect(() => pickQuestions(levelThreeTooFewChoiceWhatIf, { seed: 1, difficulty: 3 })).toThrow(
      RangeError,
    );
    expect(() =>
      pickQuestions(bank, { seed: 1, difficulty: 5 as unknown as DifficultyLevel }),
    ).toThrow(RangeError);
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
