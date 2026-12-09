import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS } from '../data/questions/question-bank';
import {
  auditQuestionBank,
  normalizeSearchText,
  parseCatalogQuestionIds,
  searchQuestions,
  summarizeQuestionBank,
} from './question-bank.audit';
import type { ChoiceQuestion, Question } from './question.model';

describe('question-bank.audit', () => {
  it('normalizes Polish diacritics and searches across question fields', () => {
    expect(normalizeSearchText('Księżyc wokół Słońca!')).toBe('ksiezyc wokol slonca');

    const matches = searchQuestions(ALL_QUESTIONS, 'ksiezyc roche');
    expect(matches.some((question) => question.id === 'W04')).toBe(true);
  });

  it('computes next sequential IDs, 4-level difficulty counts, and priority pools without 1:distance or 1:speed', () => {
    const summary = summarizeQuestionBank(ALL_QUESTIONS);

    expect(summary.total).toBeGreaterThanOrEqual(100);
    expect(summary.nextIds.distance).toMatch(/^D\d+$/);
    expect(summary.nextIds.speed).toMatch(/^S\d+$/);
    expect(summary.nextIds.choice).toMatch(/^C\d+$/);
    expect(summary.nextIds['what-if']).toMatch(/^W\d+$/);
    expect(Object.keys(summary.byDifficulty).map(Number)).toEqual([1, 2, 3, 4]);
    expect(summary.pools).toHaveLength(16);
    expect(summary.priorityPools).toHaveLength(14);
    expect(
      summary.priorityPools.some(
        (pool) => pool.difficulty === 1 && (pool.kind === 'distance' || pool.kind === 'speed'),
      ),
    ).toBe(false);
  });

  it('parses catalog table IDs and flags duplicates', () => {
    const parsed = parseCatalogQuestionIds(`
| ID | Temat | Kat. |
|---|---|---|
| D01 | Ziemia – Księżyc | 🌍 |
| C10 | Tytan | 🪐 |
| D01 | Duplikat | 🌍 |
`);

    expect(parsed.ids).toEqual(['D01', 'C10', 'D01']);
    expect(parsed.duplicates).toEqual(['D01']);
  });

  it('validates the live bank and catches duplicate prompts or catalog drift', () => {
    const baseAudit = auditQuestionBank(ALL_QUESTIONS);
    expect(baseAudit.errors).toEqual([]);
    expect(baseAudit.valid).toBe(true);

    const duplicateChoice: ChoiceQuestion = {
      id: 'C999',
      kind: 'choice',
      category: 'solar-system',
      difficulty: 1,
      prompt: 'Która planeta jest najgorętsza?',
      explanation: 'Pierwsze zdanie. Drugie zdanie.',
      source: 'https://science.nasa.gov/venus/facts/',
      options: ['A', 'B', 'C', 'D'],
      correctIndex: 0,
    };

    const withIssues: Question[] = [...ALL_QUESTIONS, duplicateChoice];
    const failedAudit = auditQuestionBank(withIssues, {
      catalogIds: ALL_QUESTIONS.map((q) => q.id),
    });

    expect(failedAudit.valid).toBe(false);
    expect(failedAudit.errors.some((err) => err.includes('C999: duplicate prompt'))).toBe(true);
    expect(
      failedAudit.errors.some((err) =>
        err.includes('C999: present in code but missing from docs/QUESTION-CATALOG.md'),
      ),
    ).toBe(true);
  });
});
