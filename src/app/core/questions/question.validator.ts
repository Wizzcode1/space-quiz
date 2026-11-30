import {
  isDistanceQuestion,
  isQuestion,
  isSpeedQuestion,
  isWhatIfQuestion,
  type Question,
  type QuestionKind,
} from './question.model';

const ID_PREFIXES: Readonly<Record<QuestionKind, string>> = {
  distance: 'D',
  speed: 'S',
  choice: 'C',
  'what-if': 'W',
};

function countSentences(value: string): number {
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

export function validateQuestion(value: unknown): value is Question {
  if (!isQuestion(value)) {
    return false;
  }

  if (!hasValidId(value) || !hasValidLength(value.explanation, 2, 3)) {
    return false;
  }

  if (isDistanceQuestion(value)) {
    return hasValidScale(value.targetKm, value.scale.minKm, value.scale.maxKm);
  }

  if (isSpeedQuestion(value)) {
    return hasValidScale(value.targetKmS, value.scale.minKmS, value.scale.maxKmS);
  }

  if (isWhatIfQuestion(value)) {
    return hasValidLength(value.theory, 3, 5);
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
