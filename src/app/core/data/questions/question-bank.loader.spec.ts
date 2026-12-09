import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DEFAULT_DIFFICULTY_LEVEL, DIFFICULTY_LEVELS } from '../../questions/question.model';
import { ALL_QUESTIONS, pickSessionQuestions } from './question-bank';
import { QuestionBankLoader } from './question-bank.loader';

describe('QuestionBankLoader & pickSessionQuestions', () => {
  it('preloads the question bank lazily and picks sessions for the selected difficulty', async () => {
    TestBed.configureTestingModule({});
    const loader = TestBed.inject(QuestionBankLoader);

    expect(loader.questionCount()).toBeNull();
    await loader.preload();

    expect(loader.questionCount()).toBe(ALL_QUESTIONS.length);
    const defaultSession = loader.pickSession(42, ['C02']);
    expect(Array.isArray(defaultSession)).toBe(true);
    if (!Array.isArray(defaultSession)) {
      throw new TypeError('Expected synchronous session after preload');
    }
    expect(defaultSession).toHaveLength(5);
    expect(defaultSession.every((q) => q.difficulty === DEFAULT_DIFFICULTY_LEVEL)).toBe(true);

    for (const difficulty of DIFFICULTY_LEVELS) {
      const session = loader.pickSession(42, [], difficulty);
      if (!Array.isArray(session)) {
        throw new TypeError(`Expected synchronous session after preload for difficulty ${difficulty}`);
      }
      expect(session).toHaveLength(5);
      expect(session.every((q) => q.difficulty === difficulty)).toBe(true);
      if (difficulty === 1) {
        expect(session.every((q) => q.kind === 'choice' || q.kind === 'what-if')).toBe(true);
      }
    }
  });

  it('progressively relaxes oldest history instead of dropping newest session IDs', () => {
    const recentSessionIds = pickSessionQuestions(7).map((q) => q.id);
    const exhaustedWhatIfIds = ALL_QUESTIONS.filter(
      (q) => q.difficulty === DEFAULT_DIFFICULTY_LEVEL && q.kind === 'what-if',
    ).map((q) => q.id);
    const history = [...recentSessionIds, ...exhaustedWhatIfIds];

    const nextSession = pickSessionQuestions(8, history);
    const nextIds = new Set(nextSession.map((q) => q.id));

    for (const recentId of recentSessionIds) {
      expect(nextIds.has(recentId)).toBe(false);
    }
  });
});
