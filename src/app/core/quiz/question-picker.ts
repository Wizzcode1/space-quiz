import {
  DEFAULT_DIFFICULTY_LEVEL,
  DIFFICULTY_LEVELS,
  QUESTION_KINDS,
  isDifficultyLevel,
  type CorrectIndex,
  type DifficultyLevel,
  type Question,
  type QuestionKind,
  type QuestionOptions,
} from '../questions/question.model';
import { mulberry32, type RandomGenerator } from './rng';

export const SESSION_QUESTION_COUNT = 5;

export const MIN_CHOICE_OR_WHAT_IF_COUNT = 3;

export const MAX_NUMERIC_QUESTIONS_BY_DIFFICULTY: Readonly<Record<DifficultyLevel, 0 | 1 | 2>> = {
  1: 0,
  2: 1,
  3: 2,
  4: 2,
};

export interface QuestionPickerOptions {
  readonly seed: number;
  readonly difficulty?: DifficultyLevel;
  readonly excludedIds?: Iterable<string>;
  readonly historyIds?: Iterable<string>;
}

export function pickQuestions(
  questions: readonly Question[],
  options: QuestionPickerOptions,
): readonly Question[];
export function pickQuestions(
  questions: readonly Question[],
  seed: number,
  excludedIds?: Iterable<string>,
  difficulty?: DifficultyLevel,
): readonly Question[];
export function pickQuestions(
  questions: readonly Question[],
  excludedIds: Iterable<string>,
  seed: number,
  difficulty?: DifficultyLevel,
): readonly Question[];
export function pickQuestions(
  questions: readonly Question[],
  seedOrOptionsOrExcluded: number | QuestionPickerOptions | Iterable<string>,
  seedOrExcluded?: number | Iterable<string>,
  explicitDifficulty?: DifficultyLevel,
): readonly Question[] {
  const { seed, difficulty, excludedIds } = normalizeArguments(
    seedOrOptionsOrExcluded,
    seedOrExcluded,
    explicitDifficulty,
  );
  if (!isDifficultyLevel(difficulty)) {
    throw new RangeError(`Unsupported difficulty level: ${String(difficulty)}`);
  }

  const random = mulberry32(seed);
  const eligible = uniqueEligibleQuestions(questions, excludedIds, difficulty);
  const pools = groupQuestionsByKind(eligible);
  const patterns = shuffled(KIND_PATTERNS_BY_DIFFICULTY[difficulty], random);

  for (const pattern of patterns) {
    if (!isPatternAvailable(pattern, pools)) {
      continue;
    }

    const selectedPools = new Map<QuestionKind, readonly Question[]>();
    const offsets = new Map<QuestionKind, number>();

    return pattern.map((kind) => {
      let pool = selectedPools.get(kind);
      if (pool === undefined) {
        pool = shuffled(pools.get(kind) ?? [], random);
        selectedPools.set(kind, pool);
      }

      const offset = offsets.get(kind) ?? 0;
      offsets.set(kind, offset + 1);
      return shuffleQuestionOptions(pool[offset], random);
    });
  }

  throw new RangeError('The question bank cannot satisfy the session constraints');
}

export function shuffleQuestionOptions<T extends Question>(
  question: T,
  random: RandomGenerator,
): T {
  if (question.kind !== 'choice' && question.kind !== 'what-if') {
    return question;
  }

  const originalIndices = shuffled([0, 1, 2, 3] as const, random);
  const options: QuestionOptions = [
    question.options[originalIndices[0]],
    question.options[originalIndices[1]],
    question.options[originalIndices[2]],
    question.options[originalIndices[3]],
  ];
  const correctIndex = toCorrectIndex(originalIndices.indexOf(question.correctIndex));

  return { ...question, options, correctIndex };
}

function normalizeArguments(
  seedOrOptionsOrExcluded: number | QuestionPickerOptions | Iterable<string>,
  seedOrExcluded?: number | Iterable<string>,
  explicitDifficulty?: DifficultyLevel,
): { seed: number; difficulty: DifficultyLevel; excludedIds: Iterable<string> } {
  if (typeof seedOrOptionsOrExcluded === 'number') {
    return {
      seed: seedOrOptionsOrExcluded,
      difficulty: explicitDifficulty ?? DEFAULT_DIFFICULTY_LEVEL,
      excludedIds: isIterable(seedOrExcluded) ? seedOrExcluded : [],
    };
  }

  if (isQuestionPickerOptions(seedOrOptionsOrExcluded)) {
    return {
      seed: seedOrOptionsOrExcluded.seed,
      difficulty: seedOrOptionsOrExcluded.difficulty ?? DEFAULT_DIFFICULTY_LEVEL,
      excludedIds: seedOrOptionsOrExcluded.excludedIds ?? seedOrOptionsOrExcluded.historyIds ?? [],
    };
  }

  if (typeof seedOrExcluded !== 'number') {
    throw new TypeError('seed must be provided');
  }

  return {
    seed: seedOrExcluded,
    difficulty: explicitDifficulty ?? DEFAULT_DIFFICULTY_LEVEL,
    excludedIds: seedOrOptionsOrExcluded,
  };
}

function isQuestionPickerOptions(
  value: QuestionPickerOptions | Iterable<string>,
): value is QuestionPickerOptions {
  return typeof value === 'object' && value !== null && 'seed' in value;
}

function isIterable(value: number | Iterable<string> | undefined): value is Iterable<string> {
  return typeof value !== 'number' && value !== undefined;
}

function uniqueEligibleQuestions(
  questions: readonly Question[],
  excludedIds: Iterable<string>,
  difficulty: DifficultyLevel,
): Question[] {
  const excluded = new Set(excludedIds);
  const seenIds = new Set<string>();

  return questions.filter((question) => {
    if (
      question.difficulty !== difficulty ||
      excluded.has(question.id) ||
      seenIds.has(question.id)
    ) {
      return false;
    }
    seenIds.add(question.id);
    return true;
  });
}

function groupQuestionsByKind(
  questions: readonly Question[],
): ReadonlyMap<QuestionKind, readonly Question[]> {
  const groups = new Map<QuestionKind, Question[]>();

  for (const question of questions) {
    const group = groups.get(question.kind);
    if (group === undefined) {
      groups.set(question.kind, [question]);
    } else {
      group.push(question);
    }
  }

  return groups;
}

function generateKindPatternsForDifficulty(
  difficulty: DifficultyLevel,
): readonly (readonly QuestionKind[])[] {
  const maxNumeric = MAX_NUMERIC_QUESTIONS_BY_DIFFICULTY[difficulty];
  const patterns: QuestionKind[][] = [];

  function visit(
    slotIndex: number,
    current: QuestionKind[],
    kindCounts: Readonly<Record<QuestionKind, number>>,
  ): void {
    if (slotIndex === SESSION_QUESTION_COUNT) {
      const choiceAndWhatIf = kindCounts.choice + kindCounts['what-if'];
      const numericCount = kindCounts.distance + kindCounts.speed;
      if (
        kindCounts['what-if'] >= 1 &&
        choiceAndWhatIf >= MIN_CHOICE_OR_WHAT_IF_COUNT &&
        numericCount <= maxNumeric
      ) {
        patterns.push([...current]);
      }
      return;
    }

    for (const kind of QUESTION_KINDS) {
      const updatedCounts = { ...kindCounts, [kind]: kindCounts[kind] + 1 };
      if (updatedCounts.distance + updatedCounts.speed > maxNumeric) {
        continue;
      }

      current.push(kind);
      visit(slotIndex + 1, current, updatedCounts);
      current.pop();
    }
  }

  visit(0, [], {
    distance: 0,
    speed: 0,
    choice: 0,
    'what-if': 0,
  });

  return patterns;
}

const KIND_PATTERNS_BY_DIFFICULTY: Readonly<
  Record<DifficultyLevel, readonly (readonly QuestionKind[])[]>
> = {
  1: generateKindPatternsForDifficulty(1),
  2: generateKindPatternsForDifficulty(2),
  3: generateKindPatternsForDifficulty(3),
  4: generateKindPatternsForDifficulty(4),
};

function isPatternAvailable(
  pattern: readonly QuestionKind[],
  pools: ReadonlyMap<QuestionKind, readonly Question[]>,
): boolean {
  const required = new Map<QuestionKind, number>();
  for (const kind of pattern) {
    required.set(kind, (required.get(kind) ?? 0) + 1);
  }

  return (
    DIFFICULTY_LEVELS.length > 0 &&
    [...required].every(([kind, count]) => (pools.get(kind)?.length ?? 0) >= count)
  );
}

function shuffled<T>(items: readonly T[], random: RandomGenerator): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function toCorrectIndex(value: number): CorrectIndex {
  if (value === 0 || value === 1 || value === 2 || value === 3) {
    return value;
  }
  throw new RangeError('correct answer index was lost while shuffling options');
}
