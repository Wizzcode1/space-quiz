import { CHOICE_QUESTIONS } from './choice.data';
import { DISTANCE_QUESTIONS } from './distance.data';
import { SPEED_QUESTIONS } from './speed.data';
import { WHAT_IF_QUESTIONS } from './what-if.data';
import type { Question } from '../../questions/question.model';
import { pickQuestions } from '../../quiz/question-picker';

export const ALL_QUESTIONS: readonly Question[] = [
  ...DISTANCE_QUESTIONS,
  ...SPEED_QUESTIONS,
  ...CHOICE_QUESTIONS,
  ...WHAT_IF_QUESTIONS,
];

export function pickSessionQuestions(
  seed: number,
  historyIds: Iterable<string> = [],
): readonly Question[] {
  try {
    return pickQuestions(ALL_QUESTIONS, { seed, historyIds });
  } catch (error) {
    if (error instanceof RangeError) {
      return pickQuestions(ALL_QUESTIONS, { seed });
    }
    throw error;
  }
}
