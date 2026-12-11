import { describe, expect, it } from 'vitest';
import {
  SCORE_HISTORY_LIMIT,
  SCORE_STORAGE_KEY,
  SCORE_STORAGE_VERSION,
  ScoreStorage,
  type ScoreStorageAdapter,
} from './score-storage';

class MemoryStorage implements ScoreStorageAdapter {
  readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

describe('ScoreStorage', () => {
  it('persists the best score per difficulty and the newest ten sessions', () => {
    const storage = new MemoryStorage();
    const scores = new ScoreStorage(storage);

    for (let score = 1; score <= 12; score += 1) {
      expect(scores.save(score * 100, [`Q${score}`], 2)).toBe(true);
    }

    expect(scores.getBestScore(2)).toBe(1200);
    expect(scores.getBestScore(1)).toBe(0);
    expect(scores.scores).toEqual([1200, 1100, 1000, 900, 800, 700, 600, 500, 400, 300]);
    expect(scores.historyIds).toEqual(['Q12', 'Q11', 'Q10']);
    expect(JSON.parse(storage.getItem(SCORE_STORAGE_KEY) ?? '{}')).toMatchObject({
      version: SCORE_STORAGE_VERSION,
      bestScores: { 1: 0, 2: 1200, 3: 0, 4: 0 },
    });

    const restored = new ScoreStorage(storage);
    expect(restored.getBestScore(2)).toBe(1200);
    expect(restored.scores).toHaveLength(SCORE_HISTORY_LIMIT);
    expect(restored.historyIds).toEqual(['Q12', 'Q11', 'Q10']);
  });

  it('keeps separate records for every difficulty level', () => {
    const scores = new ScoreStorage(null);

    expect(scores.save(3000, ['C01'], 1)).toBe(true);
    expect(scores.save(2000, ['C02'], 2)).toBe(true);
    expect(scores.save(1500, ['C03'], 1)).toBe(false);
    expect(scores.save(9000, ['C04'], 4)).toBe(true);
    expect(scores.save(2500, ['C05'], 2)).toBe(true);

    expect(scores.bestScores).toEqual({ 1: 3000, 2: 2500, 3: 0, 4: 9000 });
  });

  it('keeps every question id from the three latest sessions', () => {
    const scores = new ScoreStorage(null);

    scores.save(100, ['D01', 'C01', 'W01'], 2);
    scores.save(200, ['S01', 'C02'], 2);
    scores.save(300, ['D02', 'W02', 'C03', 'S02', 'C04'], 3);
    scores.save(400, ['D03'], 3);

    expect(scores.historyIds).toEqual(['D03', 'D02', 'W02', 'C03', 'S02', 'C04', 'S01', 'C02']);
  });

  it('falls back to memory when storage reads and writes throw', () => {
    const storage: ScoreStorageAdapter = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota exceeded');
      },
    };
    const scores = new ScoreStorage(storage);

    expect(() => scores.save(750, ['D01'], 2)).not.toThrow();
    expect(scores.getBestScore(2)).toBe(750);
    expect(scores.scores).toEqual([750]);
  });

  it('uses in-memory defaults for corrupt data', () => {
    const storage = new MemoryStorage();
    storage.values.set(SCORE_STORAGE_KEY, '{not-json');

    const scores = new ScoreStorage(storage);
    scores.save(500, ['D01'], 3);

    expect(scores.getBestScore(3)).toBe(500);
    expect(scores.historyIds).toEqual(['D01']);
  });

  it('discards invalid stored sessions while preserving valid higher records', () => {
    const storage = new MemoryStorage();
    storage.values.set(
      SCORE_STORAGE_KEY,
      JSON.stringify({
        version: SCORE_STORAGE_VERSION,
        bestScores: { 1: 4200, 2: 100, 3: 'x' },
        sessions: [
          { score: 3500, difficulty: 1, questionIds: ['D01'] },
          { score: 900, difficulty: 2, questionIds: ['D04'] },
          { score: -1, difficulty: 1, questionIds: ['D02'] },
          { score: 100, difficulty: 1, questionIds: [] },
          { score: 100, difficulty: 7, questionIds: ['D03'] },
        ],
      }),
    );

    const scores = new ScoreStorage(storage);

    expect(scores.bestScores).toEqual({ 1: 4200, 2: 900, 3: 0, 4: 0 });
    expect(scores.scores).toEqual([3500, 900]);
  });

  it('migrates v1 data by keeping question history and resetting incomparable records', () => {
    const storage = new MemoryStorage();
    storage.values.set(
      SCORE_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        bestScore: 4200,
        sessions: [{ score: 4200, questionIds: ['C01', 'W01'] }],
      }),
    );

    const scores = new ScoreStorage(storage);

    expect(scores.bestScores).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0 });
    expect(scores.getRecentQuestionIds(SCORE_HISTORY_LIMIT, 3)).toEqual(['C01', 'W01']);
    expect(scores.save(1000, ['C02'], 1)).toBe(true);
    expect(JSON.parse(storage.getItem(SCORE_STORAGE_KEY) ?? '{}')).toMatchObject({
      version: SCORE_STORAGE_VERSION,
      sessions: [
        { score: 1000, difficulty: 1, questionIds: ['C02'] },
        { score: 4200, difficulty: null, questionIds: ['C01', 'W01'] },
      ],
    });
  });

  it('rejects invalid new scores, question ids and difficulties without changing history', () => {
    const scores = new ScoreStorage(null);

    expect(() => scores.save(Number.NaN, ['D01'], 2)).toThrow(RangeError);
    expect(() => scores.save(100, [''], 2)).toThrow(TypeError);
    expect(() => scores.save(100, ['D01'], 5 as never)).toThrow(RangeError);
    expect(scores.scores).toEqual([]);
  });

  it('returns recent question IDs across up to ten sessions for larger banks', () => {
    const scores = new ScoreStorage(null);

    for (let i = 1; i <= 6; i += 1) {
      scores.save(i * 100, [`Q${i}`], 2);
    }

    expect(scores.getRecentQuestionIds()).toEqual(['Q6', 'Q5', 'Q4', 'Q3', 'Q2', 'Q1']);
    expect(scores.getRecentQuestionIds(2)).toEqual(['Q6', 'Q5']);
  });

  it('filters recent question IDs by difficulty so other levels do not use up the window', () => {
    const scores = new ScoreStorage(null);

    scores.save(100, ['C01'], 1);
    scores.save(200, ['C02'], 2);
    scores.save(300, ['C03'], 1);
    scores.save(400, ['C04'], 4);

    expect(scores.getRecentQuestionIds(SCORE_HISTORY_LIMIT, 1)).toEqual(['C03', 'C01']);
    expect(scores.getRecentQuestionIds(1, 1)).toEqual(['C03']);
    expect(scores.getRecentQuestionIds(SCORE_HISTORY_LIMIT, 3)).toEqual([]);
  });
});
