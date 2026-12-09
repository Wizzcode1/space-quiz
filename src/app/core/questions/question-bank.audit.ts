import { MAX_NUMERIC_QUESTIONS_BY_DIFFICULTY, pickQuestions } from '../quiz/question-picker';
import {
  CATEGORIES,
  DIFFICULTY_LEVELS,
  DIFFICULTY_NAMES,
  QUESTION_KINDS,
  type Category,
  type DifficultyLevel,
  type Question,
  type QuestionKind,
} from './question.model';
import {
  countSentences,
  hasValidDifficultyForKind,
  hasValidScenarioParams,
  ID_PREFIXES,
  validateQuestion,
} from './question.validator';

export interface QuestionBankAuditOptions {
  readonly catalogIds?: Iterable<string>;
  readonly strictBalance?: boolean;
  readonly similarityThreshold?: number;
}

export interface QuestionBankAuditReport {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
  readonly summary: QuestionBankSummary;
}

export interface PoolSummary {
  readonly difficulty: DifficultyLevel;
  readonly kind: QuestionKind;
  readonly count: number;
}

export interface QuestionBankSummary {
  readonly total: number;
  readonly byKind: Readonly<Record<QuestionKind, number>>;
  readonly byCategory: Readonly<Record<Category, number>>;
  readonly byDifficulty: Readonly<Record<DifficultyLevel, number>>;
  readonly pools: readonly PoolSummary[];
  readonly nextIds: Readonly<Record<QuestionKind, string>>;
  readonly priorityCategories: readonly { readonly category: Category; readonly count: number }[];
  readonly priorityPools: readonly PoolSummary[];
}

const POLISH_CHAR_MAP: Readonly<Record<string, string>> = {
  ą: 'a',
  ć: 'c',
  ę: 'e',
  ł: 'l',
  ń: 'n',
  ó: 'o',
  ś: 's',
  ź: 'z',
  ż: 'z',
};

const STOP_WORDS = new Set([
  'czy',
  'czym',
  'dlaczego',
  'do',
  'gdy',
  'gdzie',
  'ile',
  'jak',
  'jaka',
  'jaki',
  'jakim',
  'jest',
  'ktora',
  'ktorej',
  'ktory',
  'ma',
  'maja',
  'moze',
  'na',
  'najbardziej',
  'nazywa',
  'nie',
  'od',
  'okolo',
  'po',
  'podczas',
  'przez',
  'przy',
  'sie',
  'stanie',
  'to',
  'w',
  'we',
  'wokol',
  'z',
  'za',
  'ze',
]);

const MIN_KIND_COUNTS: Readonly<Record<QuestionKind, number>> = {
  distance: 20,
  speed: 15,
  choice: 40,
  'what-if': 25,
};

const MIN_CATEGORY_COUNT = 10;
const MIN_DIFFICULTY_COUNT = 20;
const MIN_LEVEL_4_COUNT = 15;

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (char) => POLISH_CHAR_MAP[char] ?? char)
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function promptTokens(prompt: string): Set<string> {
  const tokens = normalizeSearchText(prompt)
    .split(' ')
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
  return new Set(tokens);
}

function tokenJaccard(first: ReadonlySet<string>, second: ReadonlySet<string>): number {
  if (first.size === 0 || second.size === 0) {
    return 0;
  }

  let intersection = 0;
  for (const token of first) {
    if (second.has(token)) {
      intersection += 1;
    }
  }

  const union = first.size + second.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function parseCatalogQuestionIds(markdown: string): {
  readonly ids: readonly string[];
  readonly duplicates: readonly string[];
} {
  const ids: string[] = [];
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  const rowPattern = /^\|\s*([DSCW]\d+)\s*\|/gm;

  for (const match of markdown.matchAll(rowPattern)) {
    const id = match[1];
    ids.push(id);
    if (seen.has(id)) {
      duplicates.add(id);
    } else {
      seen.add(id);
    }
  }

  return { ids, duplicates: [...duplicates] };
}

export function searchQuestions(
  questions: readonly Question[],
  query: string,
): readonly Question[] {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery.length === 0) {
    return questions;
  }

  const queryTerms = normalizedQuery.split(' ');
  return questions.filter((question) => {
    const haystack = normalizeSearchText(collectSearchableFields(question));
    return queryTerms.every((term) => haystack.includes(term));
  });
}

function collectSearchableFields(question: Question): string {
  const parts: string[] = [
    question.id,
    question.kind,
    question.category,
    question.prompt,
    question.explanation,
  ];

  switch (question.kind) {
    case 'distance':
      parts.push(
        question.bodies[0].id,
        question.bodies[0].name,
        question.bodies[1].id,
        question.bodies[1].name,
      );
      break;
    case 'speed':
      parts.push(question.preset, question.subject.id, question.subject.name);
      if (question.centralBody !== undefined) {
        parts.push(question.centralBody.id, question.centralBody.name);
      }
      break;
    case 'choice':
      parts.push(...question.options);
      if (question.showcase !== undefined) {
        parts.push(question.showcase.id, question.showcase.name);
      }
      break;
    case 'what-if':
      parts.push(question.scenario, ...question.options, question.theory);
      if (question.params !== undefined) {
        parts.push(...Object.values(question.params).map(String));
      }
      break;
  }

  return parts.join(' ');
}

export function summarizeQuestionBank(questions: readonly Question[]): QuestionBankSummary {
  const byKind: Record<QuestionKind, number> = {
    distance: 0,
    speed: 0,
    choice: 0,
    'what-if': 0,
  };
  const byCategory: Record<Category, number> = {
    'solar-system': 0,
    stars: 0,
    'galaxies-cosmology': 0,
    'black-holes': 0,
    exploration: 0,
    'earth-moon': 0,
  };
  const byDifficulty: Record<DifficultyLevel, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const maxNumberByKind: Record<QuestionKind, number> = {
    distance: 0,
    speed: 0,
    choice: 0,
    'what-if': 0,
  };
  const poolCounts = new Map<string, number>();

  for (const question of questions) {
    byKind[question.kind] += 1;
    byCategory[question.category] += 1;
    byDifficulty[question.difficulty] += 1;

    const key = `${question.difficulty}:${question.kind}`;
    poolCounts.set(key, (poolCounts.get(key) ?? 0) + 1);

    const prefix = ID_PREFIXES[question.kind];
    if (question.id.startsWith(prefix)) {
      const numeric = Number.parseInt(question.id.slice(prefix.length), 10);
      if (Number.isFinite(numeric) && numeric > maxNumberByKind[question.kind]) {
        maxNumberByKind[question.kind] = numeric;
      }
    }
  }

  const pools: PoolSummary[] = [];
  for (const difficulty of DIFFICULTY_LEVELS) {
    for (const kind of QUESTION_KINDS) {
      pools.push({
        difficulty,
        kind,
        count: poolCounts.get(`${difficulty}:${kind}`) ?? 0,
      });
    }
  }

  const nextIds = {
    distance: formatNextId('distance', maxNumberByKind.distance + 1),
    speed: formatNextId('speed', maxNumberByKind.speed + 1),
    choice: formatNextId('choice', maxNumberByKind.choice + 1),
    'what-if': formatNextId('what-if', maxNumberByKind['what-if'] + 1),
  };

  const priorityCategories = CATEGORIES.map((category) => ({
    category,
    count: byCategory[category],
  })).sort(
    (left, right) => left.count - right.count || left.category.localeCompare(right.category),
  );

  const priorityPools = pools
    .filter((pool) => !isExcludedPriorityPool(pool.difficulty, pool.kind))
    .sort(
      (left, right) =>
        left.count - right.count ||
        left.difficulty - right.difficulty ||
        left.kind.localeCompare(right.kind),
    );

  return {
    total: questions.length,
    byKind,
    byCategory,
    byDifficulty,
    pools,
    nextIds,
    priorityCategories,
    priorityPools,
  };
}

function isExcludedPriorityPool(difficulty: DifficultyLevel, kind: QuestionKind): boolean {
  return !hasValidDifficultyForKind(kind, difficulty);
}

function formatNextId(kind: QuestionKind, nextNumber: number): string {
  const prefix = ID_PREFIXES[kind];
  return `${prefix}${String(nextNumber).padStart(2, '0')}`;
}

export function auditQuestionBank(
  questions: readonly Question[],
  options: QuestionBankAuditOptions = {},
): QuestionBankAuditReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const similarityThreshold = options.similarityThreshold ?? 0.82;

  const seenIds = new Set<string>();
  const normalizedPrompts = new Map<string, string>();
  const tokenizedPrompts: { readonly id: string; readonly tokens: ReadonlySet<string> }[] = [];

  for (const question of questions) {
    if (seenIds.has(question.id)) {
      errors.push(`${question.id}: duplicate question ID`);
    } else {
      seenIds.add(question.id);
    }

    if (!validateQuestion(question as unknown)) {
      errors.push(`${question.id}: ${describeValidationFailure(question)}`);
    }

    if (!/^https:\/\/\S+$/i.test(question.source.trim())) {
      errors.push(`${question.id}: source must be an https:// URL ("${question.source}")`);
    }

    if (question.kind === 'distance') {
      if (question.targetKm <= question.scale.minKm || question.targetKm >= question.scale.maxKm) {
        warnings.push(`${question.id}: targetKm lies directly on scale boundary`);
      }
    }

    if (question.kind === 'speed') {
      if (
        question.targetKmS <= question.scale.minKmS ||
        question.targetKmS >= question.scale.maxKmS
      ) {
        warnings.push(`${question.id}: targetKmS lies directly on scale boundary`);
      }
    }

    if (question.kind === 'choice' || question.kind === 'what-if') {
      const normalizedOptions = question.options.map((opt) => normalizeSearchText(opt));
      if (new Set(normalizedOptions).size !== 4) {
        errors.push(`${question.id}: options A–D must be 4 distinct answers`);
      }
    }

    const normalizedPrompt = normalizeSearchText(question.prompt);
    const existingPromptId = normalizedPrompts.get(normalizedPrompt);
    if (existingPromptId !== undefined) {
      errors.push(`${question.id}: duplicate prompt with ${existingPromptId}`);
    } else {
      normalizedPrompts.set(normalizedPrompt, question.id);
    }

    const tokens = promptTokens(question.prompt);
    if (tokens.size >= 4) {
      for (const previous of tokenizedPrompts) {
        const similarity = tokenJaccard(tokens, previous.tokens);
        if (similarity >= similarityThreshold) {
          warnings.push(
            `${question.id}: prompt is very similar (${Math.round(similarity * 100)}%) to ${previous.id}`,
          );
        }
      }
      tokenizedPrompts.push({ id: question.id, tokens });
    }
  }

  const summary = summarizeQuestionBank(questions);

  if (options.catalogIds !== undefined) {
    const catalogSet = new Set(options.catalogIds);
    for (const id of seenIds) {
      if (!catalogSet.has(id)) {
        errors.push(`${id}: present in code but missing from docs/QUESTION-CATALOG.md`);
      }
    }
    for (const id of catalogSet) {
      if (!seenIds.has(id)) {
        errors.push(`${id}: listed in docs/QUESTION-CATALOG.md but missing from code`);
      }
    }
  }

  if (questions.length > 0) {
    for (const category of CATEGORIES) {
      if (summary.byCategory[category] < MIN_CATEGORY_COUNT) {
        errors.push(
          `category "${category}" has ${summary.byCategory[category]} questions (expected >= ${MIN_CATEGORY_COUNT})`,
        );
      }
    }

    const totalChoiceWhatIf = summary.byKind.choice + summary.byKind['what-if'];
    const totalNumeric = summary.byKind.distance + summary.byKind.speed;
    if (totalChoiceWhatIf <= totalNumeric) {
      errors.push(
        `balance: choice + what-if (${totalChoiceWhatIf}) must exceed distance + speed (${totalNumeric}) across the question bank`,
      );
    }

    for (const difficulty of DIFFICULTY_LEVELS) {
      const poolByKind = new Map(
        summary.pools
          .filter((entry) => entry.difficulty === difficulty)
          .map((entry) => [entry.kind, entry.count] as const),
      );
      const distanceCount = poolByKind.get('distance') ?? 0;
      const speedCount = poolByKind.get('speed') ?? 0;
      const choiceCount = poolByKind.get('choice') ?? 0;
      const whatIfCount = poolByKind.get('what-if') ?? 0;

      if (choiceCount + whatIfCount <= distanceCount + speedCount) {
        errors.push(
          `balance: difficulty ${difficulty} (${DIFFICULTY_NAMES[difficulty]}) must have more choice + what-if (${choiceCount + whatIfCount}) than distance + speed (${distanceCount + speedCount})`,
        );
      }

      const minNumericPerKind = MAX_NUMERIC_QUESTIONS_BY_DIFFICULTY[difficulty];
      if (minNumericPerKind > 0) {
        if (distanceCount < minNumericPerKind) {
          errors.push(
            `balance: difficulty ${difficulty} (${DIFFICULTY_NAMES[difficulty]}) has ${distanceCount} "distance" questions (expected >= ${minNumericPerKind})`,
          );
        }
        if (speedCount < minNumericPerKind) {
          errors.push(
            `balance: difficulty ${difficulty} (${DIFFICULTY_NAMES[difficulty]}) has ${speedCount} "speed" questions (expected >= ${minNumericPerKind})`,
          );
        }
      }
    }

    if (summary.byDifficulty[4] < MIN_LEVEL_4_COUNT) {
      errors.push(
        `balance: difficulty 4 (${DIFFICULTY_NAMES[4]}) has ${summary.byDifficulty[4]} questions (expected >= ${MIN_LEVEL_4_COUNT})`,
      );
    }

    if (
      summary.byDifficulty[1] <= summary.byDifficulty[3] ||
      summary.byDifficulty[2] <= summary.byDifficulty[3]
    ) {
      errors.push(
        `balance: levels 1 (${summary.byDifficulty[1]}) and 2 (${summary.byDifficulty[2]}) must each have more questions than level 3 (${summary.byDifficulty[3]})`,
      );
    }

    if (summary.byDifficulty[3] <= summary.byDifficulty[4]) {
      errors.push(
        `balance: level 3 (${summary.byDifficulty[3]}) must have more questions than level 4 (${summary.byDifficulty[4]})`,
      );
    }

    for (const difficulty of DIFFICULTY_LEVELS) {
      try {
        for (let seed = 1; seed <= 25; seed += 1) {
          pickQuestions(questions, { seed, difficulty });
        }
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        errors.push(
          `picker: difficulty ${difficulty} (${DIFFICULTY_NAMES[difficulty]}) cannot build valid sessions (${detail})`,
        );
      }
    }
  }

  if (options.strictBalance) {
    for (const kind of QUESTION_KINDS) {
      if (summary.byKind[kind] < MIN_KIND_COUNTS[kind]) {
        errors.push(
          `kind "${kind}" has ${summary.byKind[kind]} questions (expected >= ${MIN_KIND_COUNTS[kind]})`,
        );
      }
    }
    for (const difficulty of DIFFICULTY_LEVELS) {
      if (summary.byDifficulty[difficulty] < MIN_DIFFICULTY_COUNT) {
        errors.push(
          `difficulty ${difficulty} has ${summary.byDifficulty[difficulty]} questions (expected >= ${MIN_DIFFICULTY_COUNT})`,
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    summary,
  };
}

function describeValidationFailure(question: Question): string {
  const prefix = ID_PREFIXES[question.kind];
  if (!new RegExp(`^${prefix}\\d+$`).test(question.id)) {
    return `ID must start with "${prefix}" followed by digits`;
  }

  if (!hasValidDifficultyForKind(question.kind, question.difficulty)) {
    return `kind "${question.kind}" cannot have difficulty 1 (Kadet allows only choice and what-if)`;
  }

  const explanationSentences = countSentences(question.explanation);
  if (explanationSentences < 2 || explanationSentences > 3) {
    return `explanation has ${explanationSentences} sentence(s), expected 2–3`;
  }

  if (question.kind === 'distance') {
    const { minKm, maxKm } = question.scale;
    if (!(
      minKm > 0 &&
      maxKm >= minKm &&
      question.targetKm >= minKm &&
      question.targetKm <= maxKm
    )) {
      return `targetKm (${question.targetKm}) is outside scale [${minKm}, ${maxKm}]`;
    }
  }

  if (question.kind === 'speed') {
    if (
      question.preset === 'rotating-body' &&
      (question.subject.radiusKm === undefined || question.subject.radiusKm <= 0)
    ) {
      return 'rotating-body preset requires subject.radiusKm > 0';
    }
    const { minKmS, maxKmS } = question.scale;
    if (!(
      minKmS > 0 &&
      maxKmS >= minKmS &&
      question.targetKmS >= minKmS &&
      question.targetKmS <= maxKmS
    )) {
      return `targetKmS (${question.targetKmS}) is outside scale [${minKmS}, ${maxKmS}]`;
    }
  }

  if (question.kind === 'what-if') {
    const theorySentences = countSentences(question.theory);
    if (theorySentences < 3 || theorySentences > 5) {
      return `theory has ${theorySentences} sentence(s), expected 3–5`;
    }
    if (!hasValidScenarioParams(question.scenario, question.params)) {
      return `unsupported params for scenario "${question.scenario}"`;
    }
  }

  return 'failed schema validation';
}
