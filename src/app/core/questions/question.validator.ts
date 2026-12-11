import {
  isDistanceQuestion,
  isQuestion,
  isSpeedQuestion,
  isWhatIfQuestion,
  type DifficultyLevel,
  type Question,
  type QuestionKind,
  type ScenarioPresetId,
} from './question.model';

export const ID_PREFIXES: Readonly<Record<QuestionKind, string>> = {
  distance: 'D',
  speed: 'S',
  choice: 'C',
  'what-if': 'W',
};

interface ScenarioVariantRule {
  readonly keys: readonly string[];
  readonly allowed: readonly string[];
}

export const SCENARIO_VARIANT_RULES: Readonly<
  Partial<Record<ScenarioPresetId, ScenarioVariantRule>>
> = {
  'binary-merger': {
    keys: ['variant', 'system', 'type'],
    allowed: ['bh-bh', 'black-hole', 'black-holes', 'ns-ns', 'neutron-star', 'neutron-stars'],
  },
  'tidal-disruption': {
    keys: ['variant', 'type'],
    allowed: [
      'star',
      'tde',
      'star-black-hole',
      'moon-ring',
      'roche',
      'roche-limit',
      'comet-planet',
      'comet',
      'comet-jupiter',
    ],
  },
  'stellar-collapse': {
    keys: ['variant', 'type'],
    allowed: [
      'core-collapse',
      'core collapse',
      'supernova',
      'type-ii',
      'type-ia',
      'type ia',
      'ia',
      'planetary-nebula',
      'planetary nebula',
      'red-giant',
      'ignition',
      'star-ignition',
      'birth',
    ],
  },
  'orbit-change': {
    keys: ['variant', 'type'],
    allowed: [
      'central-disappearance',
      'sun-disappearance',
      'light-delay',
      'spiral-infall',
      'spiral',
      'decay',
      'tidal-shift',
      'tides',
      'tidal',
    ],
  },
  flyby: {
    keys: ['variant', 'type'],
    allowed: [
      'gravity-assist',
      'gravitational-assist',
      'slingshot',
      'comet',
      'sun-comet',
      'solar-flyby',
      'ring-crossing',
      'rings',
      'planet-rings',
    ],
  },
  'particle-burst': {
    keys: ['variant', 'type', 'mode'],
    allowed: [
      'water-vacuum',
      'water',
      'vacuum',
      'water-in-vacuum',
      'cme-aurora',
      'cme',
      'aurora',
      'solar-storm',
      'pulsar',
      'neutron-star',
      'lighthouse',
      'pulsar-beams',
    ],
  },
};

export function countSentences(value: string): number {
  return value.match(/[.!?…]+[»”"'’)\]]*(?=\s|$)/g)?.length ?? 0;
}

function hasValidLength(value: string, min: number, max: number): boolean {
  const length = countSentences(value);
  return length >= min && length <= max;
}

function hasValidId(question: Question): boolean {
  const prefix = ID_PREFIXES[question.kind];
  return new RegExp(`^${prefix}\\d+$`).test(question.id);
}

function hasValidScale(target: number, min: number, max: number): boolean {
  return min > 0 && max >= min && target >= min && target <= max;
}

export function hasValidScenarioParams(
  scenario: ScenarioPresetId,
  params: Readonly<Record<string, number | string>> | undefined,
): boolean {
  if (params === undefined) {
    return true;
  }

  const rule = SCENARIO_VARIANT_RULES[scenario];
  if (rule === undefined) {
    return true;
  }

  for (const key of rule.keys) {
    const raw = params[key];
    if (typeof raw === 'string' && raw.trim().length > 0) {
      return rule.allowed.includes(raw.trim().toLowerCase());
    }
  }

  return true;
}

export function hasValidDifficultyForKind(
  kind: QuestionKind,
  difficulty: DifficultyLevel,
): boolean {
  return !(difficulty === 1 && (kind === 'distance' || kind === 'speed'));
}

export function validateQuestion(value: unknown): value is Question {
  if (!isQuestion(value)) {
    return false;
  }

  if (
    !hasValidId(value) ||
    !hasValidDifficultyForKind(value.kind, value.difficulty) ||
    !hasValidLength(value.explanation, 2, 3)
  ) {
    return false;
  }

  if (isDistanceQuestion(value)) {
    return hasValidScale(value.targetKm, value.scale.minKm, value.scale.maxKm);
  }

  if (isSpeedQuestion(value)) {
    if (
      value.preset === 'rotating-body' &&
      (value.subject.radiusKm === undefined || value.subject.radiusKm <= 0)
    ) {
      return false;
    }
    return hasValidScale(value.targetKmS, value.scale.minKmS, value.scale.maxKmS);
  }

  if (isWhatIfQuestion(value)) {
    return (
      hasValidLength(value.theory, 3, 5) && hasValidScenarioParams(value.scenario, value.params)
    );
  }

  return true;
}

export function validateQuestionBank(value: unknown): value is readonly Question[] {
  if (!Array.isArray(value) || !value.every(validateQuestion)) {
    return false;
  }

  const ids = new Set(value.map((question) => question.id));
  return ids.size === value.length;
}
