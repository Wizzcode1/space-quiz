import {
  DIFFICULTY_LEVELS,
  isDifficultyLevel,
  type DifficultyLevel,
} from '../questions/question.model';

export const SCORE_STORAGE_KEY = 'cosmic-scale:v1';
export const SCORE_STORAGE_VERSION = 2;
export const SCORE_HISTORY_LIMIT = 10;
export const QUESTION_HISTORY_SESSION_LIMIT = 3;

export type BestScores = Readonly<Record<DifficultyLevel, number>>;

export interface ScoreRecord {
  readonly score: number;
  /** `null` for legacy (v1) sessions recorded before per-difficulty records existed. */
  readonly difficulty: DifficultyLevel | null;
  readonly questionIds: readonly string[];
}

export interface ScoreStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface StoredScores {
  readonly version: typeof SCORE_STORAGE_VERSION;
  readonly bestScores: BestScores;
  readonly sessions: readonly ScoreRecord[];
}

interface LegacyScoreRecord {
  readonly score: number;
  readonly questionIds: readonly string[];
}

const EMPTY_BEST_SCORES: BestScores = { 1: 0, 2: 0, 3: 0, 4: 0 };

const EMPTY_STORAGE: StoredScores = {
  version: SCORE_STORAGE_VERSION,
  bestScores: EMPTY_BEST_SCORES,
  sessions: [],
};

export class ScoreStorage {
  private readonly storage: ScoreStorageAdapter | null;
  private data: StoredScores;

  constructor(storage: ScoreStorageAdapter | null = resolveLocalStorage()) {
    this.storage = storage;
    this.data = this.load();
  }

  get bestScores(): BestScores {
    return this.data.bestScores;
  }

  get scores(): readonly number[] {
    return this.data.sessions.map((session) => session.score);
  }

  get historyIds(): readonly string[] {
    return this.data.sessions
      .slice(0, QUESTION_HISTORY_SESSION_LIMIT)
      .flatMap((session) => [...session.questionIds]);
  }

  getBestScore(difficulty: DifficultyLevel): number {
    assertDifficulty(difficulty);
    return this.data.bestScores[difficulty];
  }

  getScores(): readonly number[] {
    return this.scores;
  }

  getHistoryIds(): readonly string[] {
    return this.historyIds;
  }

  /**
   * Question IDs from the most recent sessions. When `difficulty` is given, only sessions
   * played on that level (plus legacy sessions without a level) count towards the limit.
   */
  getRecentQuestionIds(
    sessionLimit: number = SCORE_HISTORY_LIMIT,
    difficulty?: DifficultyLevel,
  ): readonly string[] {
    if (!Number.isInteger(sessionLimit) || sessionLimit < 0) {
      throw new RangeError('sessionLimit must be a non-negative integer');
    }
    if (difficulty !== undefined) {
      assertDifficulty(difficulty);
    }

    return this.data.sessions
      .filter(
        (session) =>
          difficulty === undefined ||
          session.difficulty === null ||
          session.difficulty === difficulty,
      )
      .slice(0, sessionLimit)
      .flatMap((session) => [...session.questionIds]);
  }

  save(score: number, questionIds: readonly string[], difficulty: DifficultyLevel): boolean {
    if (!Number.isFinite(score) || score < 0) {
      throw new RangeError('score must be finite and greater than or equal to zero');
    }
    if (questionIds.length === 0 || questionIds.some((id) => id.trim().length === 0)) {
      throw new TypeError('questionIds must contain at least one non-empty string');
    }
    assertDifficulty(difficulty);

    const previousBest = this.data.bestScores[difficulty];
    const isNewBest = score > previousBest;
    const session: ScoreRecord = {
      score,
      difficulty,
      questionIds: [...questionIds],
    };
    this.data = {
      version: SCORE_STORAGE_VERSION,
      bestScores: { ...this.data.bestScores, [difficulty]: Math.max(previousBest, score) },
      sessions: [session, ...this.data.sessions].slice(0, SCORE_HISTORY_LIMIT),
    };
    this.persist();
    return isNewBest;
  }

  saveScore(score: number, questionIds: readonly string[], difficulty: DifficultyLevel): boolean {
    return this.save(score, questionIds, difficulty);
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

function assertDifficulty(difficulty: DifficultyLevel): void {
  if (!isDifficultyLevel(difficulty)) {
    throw new RangeError(`Unsupported difficulty level: ${String(difficulty)}`);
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
  if (!isRecord(value) || !Array.isArray(value['sessions'])) {
    return EMPTY_STORAGE;
  }

  if (value['version'] === 1) {
    // v1 mixed all levels without multipliers, so its record is not comparable with the
    // per-difficulty records. Only the question history is kept to avoid early repeats.
    const sessions = value['sessions']
      .filter(isLegacyScoreRecord)
      .slice(0, SCORE_HISTORY_LIMIT)
      .map((session): ScoreRecord => ({
        score: session.score,
        difficulty: null,
        questionIds: session.questionIds,
      }));
    return { version: SCORE_STORAGE_VERSION, bestScores: EMPTY_BEST_SCORES, sessions };
  }

  if (value['version'] !== SCORE_STORAGE_VERSION) {
    return EMPTY_STORAGE;
  }

  const sessions = value['sessions'].filter(isScoreRecord).slice(0, SCORE_HISTORY_LIMIT);
  const storedBest = isRecord(value['bestScores']) ? value['bestScores'] : {};
  const bestScores: Record<DifficultyLevel, number> = { ...EMPTY_BEST_SCORES };

  for (const difficulty of DIFFICULTY_LEVELS) {
    const highestSessionScore = sessions
      .filter((session) => session.difficulty === difficulty)
      .reduce((highest, session) => Math.max(highest, session.score), 0);
    const stored = storedBest[String(difficulty)];
    bestScores[difficulty] =
      typeof stored === 'number' && Number.isFinite(stored) && stored >= highestSessionScore
        ? stored
        : highestSessionScore;
  }

  return { version: SCORE_STORAGE_VERSION, bestScores, sessions };
}

function isLegacyScoreRecord(value: unknown): value is LegacyScoreRecord {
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

function isScoreRecord(value: unknown): value is ScoreRecord {
  if (!isLegacyScoreRecord(value)) {
    return false;
  }

  const difficulty = (value as unknown as Record<string, unknown>)['difficulty'];
  return difficulty === null || isDifficultyLevel(difficulty);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
