import {
  type CorrectIndex,
  type Question,
  type QuestionKind,
  type QuestionOptions,
} from '../questions/question.model';
import { mulberry32, type RandomGenerator } from './rng';

export const DIFFICULTY_RAMP = [1, 1, 2, 2, 3] as const;

const QUESTION_KINDS: readonly QuestionKind[] = ['distance', 'speed', 'choice', 'what-if'];

export interface QuestionPickerOptions {
  readonly seed: number;
  readonly excludedIds?: Iterable<string>;
  readonly historyIds?: Iterable<string>;
}

interface KindSlot {
  readonly difficulty: (typeof DIFFICULTY_RAMP)[number];
  readonly kind: QuestionKind;
}

export function pickQuestions(
  questions: readonly Question[],
  options: QuestionPickerOptions,
): readonly Question[];
export function pickQuestions(
  questions: readonly Question[],
  seed: number,
  excludedIds?: Iterable<string>,
): readonly Question[];
export function pickQuestions(
  questions: readonly Question[],
  excludedIds: Iterable<string>,
  seed: number,
): readonly Question[];
export function pickQuestions(
  questions: readonly Question[],
  seedOrOptionsOrExcluded: number | QuestionPickerOptions | Iterable<string>,
  seedOrExcluded?: number | Iterable<string>,
): readonly Question[] {
  const { seed, excludedIds } = normalizeArguments(seedOrOptionsOrExcluded, seedOrExcluded);
  const random = mulberry32(seed);
  const eligible = uniqueEligibleQuestions(questions, excludedIds);
  const pools = groupQuestions(eligible);
  const patterns = shuffled(KIND_PATTERNS, random);

  for (const pattern of patterns) {
    if (!isPatternAvailable(pattern, pools)) {
      continue;
    }

    const selectedPools = new Map<string, readonly Question[]>();
    const offsets = new Map<string, number>();

    return pattern.map((slot) => {
      const key = poolKey(slot.difficulty, slot.kind);
      let pool = selectedPools.get(key);
      if (pool === undefined) {
        pool = shuffled(pools.get(key) ?? [], random);
        selectedPools.set(key, pool);
      }

      const offset = offsets.get(key) ?? 0;
      offsets.set(key, offset + 1);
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
): { seed: number; excludedIds: Iterable<string> } {
  if (typeof seedOrOptionsOrExcluded === 'number') {
    return {
      seed: seedOrOptionsOrExcluded,
      excludedIds: isIterable(seedOrExcluded) ? seedOrExcluded : [],
    };
  }

  if (isQuestionPickerOptions(seedOrOptionsOrExcluded)) {
    return {
      seed: seedOrOptionsOrExcluded.seed,
      excludedIds: seedOrOptionsOrExcluded.excludedIds ?? seedOrOptionsOrExcluded.historyIds ?? [],
    };
  }

  if (typeof seedOrExcluded !== 'number') {
    throw new TypeError('seed must be provided');
  }

  return { seed: seedOrExcluded, excludedIds: seedOrOptionsOrExcluded };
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
): Question[] {
  const excluded = new Set(excludedIds);
  const seenIds = new Set<string>();

  return questions.filter((question) => {
    if (excluded.has(question.id) || seenIds.has(question.id)) {
      return false;
    }
    seenIds.add(question.id);
    return true;
  });
}

function groupQuestions(questions: readonly Question[]): ReadonlyMap<string, readonly Question[]> {
  const groups = new Map<string, Question[]>();

  for (const question of questions) {
    const key = poolKey(question.difficulty, question.kind);
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, [question]);
    } else {
      group.push(question);
    }
  }

  return groups;
}

function generateKindPatterns(): KindSlot[][] {
  const patterns: KindSlot[][] = [];

  function visit(
    slotIndex: number,
    current: KindSlot[],
    kindCounts: Readonly<Record<QuestionKind, number>>,
  ): void {
    if (slotIndex === DIFFICULTY_RAMP.length) {
      if (kindCounts['what-if'] > 0) {
        patterns.push([...current]);
      }
      return;
    }

    for (const kind of QUESTION_KINDS) {
      if (kindCounts[kind] === 2) {
        continue;
      }

      const updatedCounts = { ...kindCounts, [kind]: kindCounts[kind] + 1 };
      current.push({ difficulty: DIFFICULTY_RAMP[slotIndex], kind });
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

const KIND_PATTERNS: readonly (readonly KindSlot[])[] = generateKindPatterns();

function isPatternAvailable(
  pattern: readonly KindSlot[],
  pools: ReadonlyMap<string, readonly Question[]>,
): boolean {
  const required = new Map<string, number>();
  for (const slot of pattern) {
    const key = poolKey(slot.difficulty, slot.kind);
    required.set(key, (required.get(key) ?? 0) + 1);
  }

  return [...required].every(([key, count]) => (pools.get(key)?.length ?? 0) >= count);
}

function poolKey(difficulty: number, kind: QuestionKind): string {
  return `${difficulty}:${kind}`;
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
