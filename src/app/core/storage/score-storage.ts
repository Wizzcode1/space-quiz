export const SCORE_STORAGE_KEY = 'cosmic-scale:v1';
export const SCORE_HISTORY_LIMIT = 10;
export const QUESTION_HISTORY_SESSION_LIMIT = 3;

export interface ScoreRecord {
  readonly score: number;
  readonly questionIds: readonly string[];
}

export interface ScoreStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface StoredScores {
  readonly version: 1;
  readonly bestScore: number;
  readonly sessions: readonly ScoreRecord[];
}

const EMPTY_STORAGE: StoredScores = {
  version: 1,
  bestScore: 0,
  sessions: [],
};

export class ScoreStorage {
  private readonly storage: ScoreStorageAdapter | null;
  private data: StoredScores;

  constructor(storage: ScoreStorageAdapter | null = resolveLocalStorage()) {
    this.storage = storage;
    this.data = this.load();
  }

  get bestScore(): number {
    return this.data.bestScore;
  }

  get scores(): readonly number[] {
    return this.data.sessions.map((session) => session.score);
  }

  get historyIds(): readonly string[] {
    return this.data.sessions
      .slice(0, QUESTION_HISTORY_SESSION_LIMIT)
      .flatMap((session) => [...session.questionIds]);
  }

  getBestScore(): number {
    return this.bestScore;
  }

  getScores(): readonly number[] {
    return this.scores;
  }

  getHistoryIds(): readonly string[] {
    return this.historyIds;
  }

  getRecentQuestionIds(sessionLimit: number = SCORE_HISTORY_LIMIT): readonly string[] {
    if (!Number.isInteger(sessionLimit) || sessionLimit < 0) {
      throw new RangeError('sessionLimit must be a non-negative integer');
    }
    return this.data.sessions.slice(0, sessionLimit).flatMap((session) => [...session.questionIds]);
  }

  save(score: number, questionIds: readonly string[]): boolean {
    if (!Number.isFinite(score) || score < 0) {
      throw new RangeError('score must be finite and greater than or equal to zero');
    }
    if (questionIds.length === 0 || questionIds.some((id) => id.trim().length === 0)) {
      throw new TypeError('questionIds must contain at least one non-empty string');
    }

    const isNewBest = score > this.data.bestScore;
    const session: ScoreRecord = {
      score,
      questionIds: [...questionIds],
    };
    this.data = {
      version: 1,
      bestScore: Math.max(this.data.bestScore, score),
      sessions: [session, ...this.data.sessions].slice(0, SCORE_HISTORY_LIMIT),
    };
    this.persist();
    return isNewBest;
  }

  saveScore(score: number, questionIds: readonly string[]): boolean {
    return this.save(score, questionIds);
  }

  private load(): StoredScores {
    if (this.storage === null) {
      return EMPTY_STORAGE;
    }

    try {
      const raw = this.storage.getItem(SCORE_STORAGE_KEY);
      if (raw === null) {
        return EMPTY_STORAGE;
      }
      return parseStoredScores(raw);
    } catch {
      return EMPTY_STORAGE;
    }
  }

  private persist(): void {
    if (this.storage === null) {
      return;
    }

    try {
      this.storage.setItem(SCORE_STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // The in-memory state remains authoritative when storage is unavailable.
    }
  }
}

function resolveLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function parseStoredScores(raw: string): StoredScores {
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || value['version'] !== 1 || !Array.isArray(value['sessions'])) {
    return EMPTY_STORAGE;
  }

  const sessions = value['sessions'].filter(isScoreRecord).slice(0, SCORE_HISTORY_LIMIT);
  const highestSessionScore = sessions.reduce(
    (highest, session) => Math.max(highest, session.score),
    0,
  );
  const bestScore =
    typeof value['bestScore'] === 'number' &&
    Number.isFinite(value['bestScore']) &&
    value['bestScore'] >= highestSessionScore
      ? value['bestScore']
      : highestSessionScore;

  return {
    version: 1,
    bestScore,
    sessions,
  };
}

function isScoreRecord(value: unknown): value is ScoreRecord {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value['score'] === 'number' &&
    Number.isFinite(value['score']) &&
    value['score'] >= 0 &&
    Array.isArray(value['questionIds']) &&
    value['questionIds'].length > 0 &&
    value['questionIds'].every((id) => typeof id === 'string' && id.trim().length > 0)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
