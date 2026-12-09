import { BATCH_QUESTIONS } from './batches';
import { CHOICE_QUESTIONS } from './choice.data';
import { DISTANCE_QUESTIONS } from './distance.data';
import { SPEED_QUESTIONS } from './speed.data';
import { WHAT_IF_QUESTIONS } from './what-if.data';
import {
  DEFAULT_DIFFICULTY_LEVEL,
  type DifficultyLevel,
  type Question,
} from '../../questions/question.model';
import { pickQuestions } from '../../quiz/question-picker';

export const ALL_QUESTIONS: readonly Question[] = [
  ...DISTANCE_QUESTIONS,
  ...SPEED_QUESTIONS,
  ...CHOICE_QUESTIONS,
  ...WHAT_IF_QUESTIONS,
  ...BATCH_QUESTIONS,
];

export function pickSessionQuestions(
  seed: number,
  historyIds: Iterable<string> = [],
  difficulty: DifficultyLevel = DEFAULT_DIFFICULTY_LEVEL,
  questions: readonly Question[] = ALL_QUESTIONS,
): readonly Question[] {
  const orderedHistory = Array.from(new Set(historyIds));
  const step = 5;

  for (let keep = orderedHistory.length; keep > 0; keep = Math.max(0, keep - step)) {
    try {
      return pickQuestions(questions, {
        seed,
        difficulty,
        historyIds: orderedHistory.slice(0, keep),
      });
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
    }
  }

  return pickQuestions(questions, { seed, difficulty });
}
