import { describe, expect, it } from 'vitest';
import {
  SCORE_HISTORY_LIMIT,
  SCORE_STORAGE_KEY,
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
  it('persists the best score and the newest ten sessions', () => {
    const storage = new MemoryStorage();
    const scores = new ScoreStorage(storage);

    for (let score = 1; score <= 12; score += 1) {
      expect(scores.save(score * 100, [`Q${score}`])).toBe(true);
    }

    expect(scores.bestScore).toBe(1200);
    expect(scores.scores).toEqual([1200, 1100, 1000, 900, 800, 700, 600, 500, 400, 300]);
    expect(scores.historyIds).toEqual(['Q12', 'Q11', 'Q10']);
    expect(JSON.parse(storage.getItem(SCORE_STORAGE_KEY) ?? '{}')).toMatchObject({
      version: 1,
      bestScore: 1200,
    });

    const restored = new ScoreStorage(storage);
    expect(restored.bestScore).toBe(1200);
    expect(restored.scores).toHaveLength(SCORE_HISTORY_LIMIT);
    expect(restored.historyIds).toEqual(['Q12', 'Q11', 'Q10']);
  });

  it('keeps every question id from the three latest sessions', () => {
    const scores = new ScoreStorage(null);

    scores.save(100, ['D01', 'C01', 'W01']);
    scores.save(200, ['S01', 'C02']);
    scores.save(300, ['D02', 'W02', 'C03', 'S02', 'C04']);
    scores.save(400, ['D03']);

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

    expect(() => scores.save(750, ['D01'])).not.toThrow();
    expect(scores.bestScore).toBe(750);
    expect(scores.scores).toEqual([750]);
  });

  it('uses in-memory defaults for corrupt data', () => {
    const storage = new MemoryStorage();
    storage.values.set(SCORE_STORAGE_KEY, '{not-json');

    const scores = new ScoreStorage(storage);
    scores.save(500, ['D01']);

    expect(scores.bestScore).toBe(500);
    expect(scores.historyIds).toEqual(['D01']);
  });

  it('discards invalid stored sessions while preserving a valid higher record', () => {
    const storage = new MemoryStorage();
    storage.values.set(
      SCORE_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        bestScore: 4200,
        sessions: [
          { score: 3500, questionIds: ['D01'] },
          { score: -1, questionIds: ['D02'] },
          { score: 100, questionIds: [] },
        ],
      }),
    );

    const scores = new ScoreStorage(storage);

    expect(scores.bestScore).toBe(4200);
    expect(scores.scores).toEqual([3500]);
  });

  it('rejects invalid new scores and question ids without changing history', () => {
    const scores = new ScoreStorage(null);

    expect(() => scores.save(Number.NaN, ['D01'])).toThrow(RangeError);
    expect(() => scores.save(100, [''])).toThrow(TypeError);
    expect(scores.scores).toEqual([]);
  });

  it('returns recent question IDs across up to ten sessions for larger banks', () => {
    const scores = new ScoreStorage(null);

    for (let i = 1; i <= 6; i += 1) {
      scores.save(i * 100, [`Q${i}`]);
    }

    expect(scores.getRecentQuestionIds()).toEqual(['Q6', 'Q5', 'Q4', 'Q3', 'Q2', 'Q1']);
    expect(scores.getRecentQuestionIds(2)).toEqual(['Q6', 'Q5']);
  });
});
