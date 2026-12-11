import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS } from '../data/questions/question-bank';
import {
  auditQuestionBank,
  normalizeSearchText,
  parseCatalogQuestionIds,
  searchQuestions,
  summarizeQuestionBank,
} from './question-bank.audit';
import {
  CATEGORIES,
  DIFFICULTY_LEVELS,
  type ChoiceQuestion,
  type DistanceQuestion,
  type Question,
  type SpeedQuestion,
} from './question.model';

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
    const baseAudit = auditQuestionBank(ALL_QUESTIONS, { strictBalance: true });
    expect(baseAudit.errors).toEqual([]);
    expect(baseAudit.warnings).toEqual([]);
    expect(baseAudit.valid).toBe(true);
    expect(
      ALL_QUESTIONS.some(
        (question) =>
          question.difficulty === 1 && (question.kind === 'distance' || question.kind === 'speed'),
      ),
    ).toBe(false);
    expect(baseAudit.summary.byDifficulty[1]).toBeGreaterThanOrEqual(45);
    expect(baseAudit.summary.byDifficulty[2]).toBeGreaterThanOrEqual(50);
    expect(baseAudit.summary.byDifficulty[1]).toBeGreaterThan(baseAudit.summary.byDifficulty[3]);
    expect(baseAudit.summary.byDifficulty[2]).toBeGreaterThan(baseAudit.summary.byDifficulty[3]);
    expect(baseAudit.summary.byDifficulty[3]).toBeGreaterThan(baseAudit.summary.byDifficulty[4]);
    expect(baseAudit.summary.byDifficulty[4]).toBeGreaterThanOrEqual(15);
    expect(baseAudit.summary.byDifficulty[4]).toBeLessThanOrEqual(22);

    for (const category of CATEGORIES) {
      expect(baseAudit.summary.byCategory[category]).toBeGreaterThanOrEqual(10);
    }

    for (const difficulty of DIFFICULTY_LEVELS) {
      const pools = new Map(
        baseAudit.summary.pools
          .filter((entry) => entry.difficulty === difficulty)
          .map((entry) => [entry.kind, entry.count] as const),
      );
      const distanceCount = pools.get('distance') ?? 0;
      const speedCount = pools.get('speed') ?? 0;
      const choiceCount = pools.get('choice') ?? 0;
      const whatIfCount = pools.get('what-if') ?? 0;

      expect(choiceCount + whatIfCount).toBeGreaterThan(distanceCount + speedCount);
      if (difficulty >= 3) {
        expect(distanceCount).toBeGreaterThanOrEqual(2);
        expect(speedCount).toBeGreaterThanOrEqual(2);
      }
    }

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

  it('rejects distance and speed questions assigned to difficulty 1', () => {
    const baseDistance = ALL_QUESTIONS.find(
      (question): question is DistanceQuestion => question.kind === 'distance',
    );
    const baseSpeed = ALL_QUESTIONS.find(
      (question): question is SpeedQuestion => question.kind === 'speed',
    );
    if (!baseDistance || !baseSpeed) {
      throw new Error('Expected distance and speed questions in ALL_QUESTIONS');
    }

    const invalidDistance: DistanceQuestion = {
      ...baseDistance,
      id: 'D999',
      difficulty: 1,
      prompt: 'Testowy dystans niedozwolony na poziomie Kadet?',
    };
    const invalidSpeed: SpeedQuestion = {
      ...baseSpeed,
      id: 'S999',
      difficulty: 1,
      prompt: 'Testowa prędkość niedozwolona na poziomie Kadet?',
    };

    const report = auditQuestionBank([...ALL_QUESTIONS, invalidDistance, invalidSpeed]);
    expect(report.valid).toBe(false);
    expect(
      report.errors.some((err) =>
        err.includes('D999: kind "distance" cannot have difficulty 1'),
      ),
    ).toBe(true);
    expect(
      report.errors.some((err) => err.includes('S999: kind "speed" cannot have difficulty 1')),
    ).toBe(true);
  });

  it('enforces full 1–4 playability, choice+what-if majority, category floor, and difficulty hierarchy', () => {
    const withoutLevel4WhatIf = ALL_QUESTIONS.filter(
      (q) => !(q.difficulty === 4 && q.kind === 'what-if'),
    );
    const unplayableLevel4 = auditQuestionBank(withoutLevel4WhatIf);
    expect(unplayableLevel4.valid).toBe(false);
    expect(
      unplayableLevel4.errors.some((err) =>
        err.includes('picker: difficulty 4 (Astrofizyk) cannot build valid sessions'),
      ),
    ).toBe(true);

    const onlyOneLevel4Distance = ALL_QUESTIONS.filter(
      (q) => !(q.difficulty === 4 && q.kind === 'distance' && q.id !== 'D20'),
    );
    const missingNumericReport = auditQuestionBank(onlyOneLevel4Distance);
    expect(missingNumericReport.valid).toBe(false);
    expect(
      missingNumericReport.errors.some((err) =>
        err.includes('difficulty 4 (Astrofizyk) has 1 "distance" questions (expected >= 2)'),
      ),
    ).toBe(true);

    const numericHeavyLevel3 = ALL_QUESTIONS.filter(
      (q) =>
        !(
          q.difficulty === 3 &&
          (q.kind === 'choice' || q.kind === 'what-if') &&
          Number(q.id.slice(1)) >= 70
        ) &&
        !(
          q.difficulty === 3 &&
          q.kind === 'what-if' &&
          Number(q.id.slice(1)) >= 39
        ),
    );
    const lostMajorityReport = auditQuestionBank(numericHeavyLevel3);
    expect(lostMajorityReport.valid).toBe(false);
    expect(
      lostMajorityReport.errors.some((err) =>
        err.includes(
          'difficulty 3 (Ekspert) must have more choice + what-if (15) than distance + speed (19)',
        ),
      ),
    ).toBe(true);

    const shrunkKadet = ALL_QUESTIONS.filter(
      (q) =>
        !(q.difficulty === 1 && q.kind === 'choice' && Number(q.id.slice(1)) >= 48) &&
        !(q.difficulty === 1 && q.kind === 'what-if' && Number(q.id.slice(1)) >= 47),
    );
    const brokenHierarchyReport = auditQuestionBank(shrunkKadet);
    expect(brokenHierarchyReport.valid).toBe(false);
    expect(
      brokenHierarchyReport.errors.some((err) =>
        err.includes('must each have more questions than level 3'),
      ),
    ).toBe(true);

    const starvedBlackHoles = ALL_QUESTIONS.filter((q) => q.category !== 'black-holes');
    const starvedCategoryReport = auditQuestionBank(starvedBlackHoles);
    expect(starvedCategoryReport.valid).toBe(false);
    expect(
      starvedCategoryReport.errors.some((err) =>
        err.includes('category "black-holes" has 0 questions (expected >= 10)'),
      ),
    ).toBe(true);
  });
});
