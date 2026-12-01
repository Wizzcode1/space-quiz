import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS, pickSessionQuestions } from './question-bank';
import { QuestionBankLoader } from './question-bank.loader';

describe('QuestionBankLoader & pickSessionQuestions', () => {
  it('preloads the question bank lazily and exposes total question count', async () => {
    TestBed.configureTestingModule({});
    const loader = TestBed.inject(QuestionBankLoader);

    expect(loader.questionCount()).toBeNull();
    await loader.preload();

    expect(loader.questionCount()).toBe(ALL_QUESTIONS.length);
    const session = loader.pickSession(42, ['D01']);
    expect(Array.isArray(session)).toBe(true);
    expect(session).toHaveLength(5);
  });

  it('progressively relaxes oldest history instead of dropping newest session IDs', () => {
    const recentSessionIds = pickSessionQuestions(7).map((q) => q.id);
    const exhaustedSpeedIds = ALL_QUESTIONS.filter((q) => q.kind === 'speed').map((q) => q.id);
    const history = [...recentSessionIds, ...exhaustedSpeedIds];

    const nextSession = pickSessionQuestions(8, history);
    const nextIds = new Set(nextSession.map((q) => q.id));

    for (const recentId of recentSessionIds) {
      expect(nextIds.has(recentId)).toBe(false);
    }
  });
});
