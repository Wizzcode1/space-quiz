import { type DistanceUnit } from '../math/unit-converter';
import { type SpeedUnit } from '../math/speed-converter';

export type QuestionKind = 'distance' | 'speed' | 'choice' | 'what-if';

export type DifficultyLevel = 1 | 2 | 3 | 4;

export const DIFFICULTY_LEVELS: readonly DifficultyLevel[] = [1, 2, 3, 4];

export const DEFAULT_DIFFICULTY_LEVEL: DifficultyLevel = 2;

export const DIFFICULTY_NAMES = {
  1: 'Kadet',
  2: 'Odkrywca',
  3: 'Ekspert',
  4: 'Astrofizyk',
} as const satisfies Readonly<Record<DifficultyLevel, string>>;

export const DIFFICULTY_SCORE_MULTIPLIERS = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
} as const satisfies Readonly<Record<DifficultyLevel, number>>;

export type Category =
  'solar-system' | 'stars' | 'galaxies-cosmology' | 'black-holes' | 'exploration' | 'earth-moon';

export type BodyKind =
  'planet' | 'moon' | 'star' | 'black-hole' | 'galaxy' | 'comet' | 'spacecraft' | 'probe';

export interface BodyRef {
  id: string;
  name: string;
  kind: BodyKind;
  radiusKm?: number;
  color?: string;
}

export { type SpeedUnit } from '../math/speed-converter';

export type SpeedPresetId = 'rotating-body' | 'orbiting-body' | 'linear-flyby';

export type ScenarioPresetId =
  | 'binary-merger'
  | 'tidal-disruption'
  | 'stellar-collapse'
  | 'orbit-change'
  | 'impact'
  | 'flyby'
  | 'galaxy-merger'
  | 'lensing'
  | 'expansion'
  | 'particle-burst'
  | 'event-horizon'
  | 'drop-test'
  | 'rotation-stop';

export interface QuestionBase {
  id: string;
  kind: QuestionKind;
  category: Category;
  difficulty: DifficultyLevel;
  prompt: string;
  explanation: string;
  source: string;
}

export interface DistanceQuestion extends QuestionBase {
  kind: 'distance';
  bodies: [BodyRef, BodyRef];
  targetKm: number;
  scale: { minKm: number; maxKm: number };
  defaultUnit: DistanceUnit;
}

export interface SpeedQuestion extends QuestionBase {
  kind: 'speed';
  preset: SpeedPresetId;
  subject: BodyRef;
  targetKmS: number;
  scale: { minKmS: number; maxKmS: number };
  defaultUnit: SpeedUnit;
  orbitRadiusKm?: number;
  centralBody?: BodyRef;
  latitudeDeg?: number;
}

export type QuestionOptions = [string, string, string, string];
export type CorrectIndex = 0 | 1 | 2 | 3;

export interface ChoiceQuestion extends QuestionBase {
  kind: 'choice';
  options: QuestionOptions;
  correctIndex: CorrectIndex;
  showcase?: BodyRef;
}

export interface WhatIfQuestion extends QuestionBase {
  kind: 'what-if';
  scenario: ScenarioPresetId;
  params?: Record<string, number | string>;
  options: QuestionOptions;
  correctIndex: CorrectIndex;
  theory: string;
}

export type Question = DistanceQuestion | SpeedQuestion | ChoiceQuestion | WhatIfQuestion;

export const QUESTION_KINDS: readonly QuestionKind[] = ['distance', 'speed', 'choice', 'what-if'];

export const CATEGORIES: readonly Category[] = [
  'solar-system',
  'stars',
  'galaxies-cosmology',
  'black-holes',
  'exploration',
  'earth-moon',
];

export const BODY_KINDS: readonly BodyKind[] = [
  'planet',
  'moon',
  'star',
  'black-hole',
  'galaxy',
  'comet',
  'spacecraft',
  'probe',
];

export const DISTANCE_UNITS: readonly DistanceUnit[] = [
  'km',
  'thousand_km',
  'million_km',
  'earth_diameters',
  'au',
  'light_years',
];

export const SPEED_UNITS: readonly SpeedUnit[] = ['km_h', 'km_s', 'm_s', 'percent_c'];

export const SPEED_PRESETS: readonly SpeedPresetId[] = [
  'rotating-body',
  'orbiting-body',
  'linear-flyby',
];

export const SCENARIO_PRESETS: readonly ScenarioPresetId[] = [
  'binary-merger',
  'tidal-disruption',
  'stellar-collapse',
  'orbit-change',
  'impact',
  'flyby',
  'galaxy-merger',
  'lensing',
  'expansion',
  'particle-burst',
  'event-horizon',
  'drop-test',
  'rotation-stop',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isOneOf<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === 'string' && values.includes(value as T);
}

function isOptions(value: unknown): value is QuestionOptions {
  return Array.isArray(value) && value.length === 4 && value.every(isNonEmptyString);
}

function isCorrectIndex(value: unknown): value is CorrectIndex {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 3;
}

export function isDifficultyLevel(value: unknown): value is DifficultyLevel {
  return value === 1 || value === 2 || value === 3 || value === 4;
}

function hasQuestionBase(value: Record<string, unknown>): boolean {
  return (
    isNonEmptyString(value['id']) &&
    isOneOf(value['category'], CATEGORIES) &&
    isDifficultyLevel(value['difficulty']) &&
    isNonEmptyString(value['prompt']) &&
    isNonEmptyString(value['explanation']) &&
    isNonEmptyString(value['source'])
  );
}

export function isBodyRef(value: unknown): value is BodyRef {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value['id']) &&
    isNonEmptyString(value['name']) &&
    isOneOf(value['kind'], BODY_KINDS) &&
    (value['radiusKm'] === undefined ||
      (isFiniteNumber(value['radiusKm']) && value['radiusKm'] > 0)) &&
    (value['color'] === undefined || isNonEmptyString(value['color']))
  );
}

export function isDistanceQuestion(value: unknown): value is DistanceQuestion {
  if (!isRecord(value) || value['kind'] !== 'distance' || !hasQuestionBase(value)) {
    return false;
  }

  const scale = value['scale'];
  return (
    Array.isArray(value['bodies']) &&
    value['bodies'].length === 2 &&
    value['bodies'].every(isBodyRef) &&
    isFiniteNumber(value['targetKm']) &&
    isRecord(scale) &&
    isFiniteNumber(scale['minKm']) &&
    isFiniteNumber(scale['maxKm']) &&
    isOneOf(value['defaultUnit'], DISTANCE_UNITS)
  );
}

export function isSpeedQuestion(value: unknown): value is SpeedQuestion {
  if (!isRecord(value) || value['kind'] !== 'speed' || !hasQuestionBase(value)) {
    return false;
  }

  const scale = value['scale'];
  const orbitRadiusKm = value['orbitRadiusKm'];
  const centralBody = value['centralBody'];
  const latitudeDeg = value['latitudeDeg'];

  return (
    isOneOf(value['preset'], SPEED_PRESETS) &&
    isBodyRef(value['subject']) &&
    isFiniteNumber(value['targetKmS']) &&
    isRecord(scale) &&
    isFiniteNumber(scale['minKmS']) &&
    isFiniteNumber(scale['maxKmS']) &&
    isOneOf(value['defaultUnit'], SPEED_UNITS) &&
    (orbitRadiusKm === undefined || (isFiniteNumber(orbitRadiusKm) && orbitRadiusKm > 0)) &&
    (centralBody === undefined || isBodyRef(centralBody)) &&
    (latitudeDeg === undefined ||
      (isFiniteNumber(latitudeDeg) && latitudeDeg >= -90 && latitudeDeg <= 90))
  );
}

export function isChoiceQuestion(value: unknown): value is ChoiceQuestion {
  if (!isRecord(value) || value['kind'] !== 'choice' || !hasQuestionBase(value)) {
    return false;
  }

  return (
    isOptions(value['options']) &&
    isCorrectIndex(value['correctIndex']) &&
    (value['showcase'] === undefined || isBodyRef(value['showcase']))
  );
}

function isParams(value: unknown): value is Record<string, number | string> {
  if (!isRecord(value)) {
    return false;
  }

  return Object.values(value).every(
    (item) => typeof item === 'string' || (typeof item === 'number' && Number.isFinite(item)),
  );
}

export function isWhatIfQuestion(value: unknown): value is WhatIfQuestion {
  if (!isRecord(value) || value['kind'] !== 'what-if' || !hasQuestionBase(value)) {
    return false;
  }

  return (
    isOneOf(value['scenario'], SCENARIO_PRESETS) &&
    (value['params'] === undefined || isParams(value['params'])) &&
    isOptions(value['options']) &&
    isCorrectIndex(value['correctIndex']) &&
    isNonEmptyString(value['theory'])
  );
}

export function isQuestion(value: unknown): value is Question {
  return (
    isDistanceQuestion(value) ||
    isSpeedQuestion(value) ||
    isChoiceQuestion(value) ||
    isWhatIfQuestion(value)
  );
}
