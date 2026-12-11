import { computed, Injectable, signal } from '@angular/core';
import { type SpeedUnit } from '../math/speed-converter';
import { type DistanceUnit } from '../math/unit-converter';
import {
  applyScoreMultiplier,
  MAX_ROUND_SCORE,
  scoreChoice,
  scoreGuess,
  scoreSpeed,
  type ScoringResult,
} from '../math/scoring';
import {
  DEFAULT_DIFFICULTY_LEVEL,
  DIFFICULTY_SCORE_MULTIPLIERS,
  isDifficultyLevel,
  type CorrectIndex,
  type DifficultyLevel,
  type DistanceQuestion,
  type Question,
  type QuestionKind,
  type SpeedQuestion,
} from '../questions/question.model';

export type QuizSessionPhase = 'WELCOME' | 'QUESTION' | 'REVEAL' | 'SUMMARY';

export type QuizAnswer =
  | { readonly kind: 'distance'; readonly km: number }
  | { readonly kind: 'speed'; readonly kmS: number }
  | { readonly kind: 'choice'; readonly index: CorrectIndex }
  | { readonly kind: 'what-if'; readonly index: CorrectIndex };

export interface QuizResult {
  readonly questionId: string;
  readonly kind: QuestionKind;
  readonly answer: QuizAnswer;
  /** Accuracy score of the answer (0–1000), independent of difficulty. */
  readonly score: number;
  /** Points awarded after applying the session difficulty multiplier. */
  readonly points: number;
  readonly scoring: ScoringResult | null;
}

export const QUIZ_SESSION_LENGTH = 5;

@Injectable({ providedIn: 'root' })
export class QuizSessionStore {
  private readonly phaseSignal = signal<QuizSessionPhase>('WELCOME');
  private readonly questionsSignal = signal<readonly Question[]>([]);
  private readonly currentIndexSignal = signal(0);
  private readonly resultsSignal = signal<readonly QuizResult[]>([]);
  private readonly currentDistanceKmSignal = signal(0);
  private readonly currentSpeedKmSSignal = signal(0);
  private readonly selectedUnitSignal = signal<DistanceUnit>('km');
  private readonly selectedSpeedUnitSignal = signal<SpeedUnit>('km_s');
  private readonly selectedDifficultySignal = signal<DifficultyLevel>(DEFAULT_DIFFICULTY_LEVEL);
  private readonly sessionDifficultySignal = signal<DifficultyLevel>(DEFAULT_DIFFICULTY_LEVEL);

  readonly phase = this.phaseSignal.asReadonly();
  readonly questions = this.questionsSignal.asReadonly();
  readonly currentIndex = this.currentIndexSignal.asReadonly();
  readonly results = this.resultsSignal.asReadonly();
  readonly currentDistanceKm = this.currentDistanceKmSignal.asReadonly();
  readonly currentSpeedKmS = this.currentSpeedKmSSignal.asReadonly();
  readonly selectedUnit = this.selectedUnitSignal.asReadonly();
  readonly selectedSpeedUnit = this.selectedSpeedUnitSignal.asReadonly();
  readonly selectedDifficulty = this.selectedDifficultySignal.asReadonly();
  readonly sessionDifficulty = this.sessionDifficultySignal.asReadonly();

  readonly scoreMultiplier = computed(
    () => DIFFICULTY_SCORE_MULTIPLIERS[this.sessionDifficultySignal()],
  );

  readonly maxRoundPoints = computed(() => MAX_ROUND_SCORE * this.scoreMultiplier());

  readonly currentQuestion = computed<Question | null>(
    () => this.questionsSignal()[this.currentIndexSignal()] ?? null,
  );

  readonly currentResult = computed<QuizResult | null>(
    () => this.resultsSignal()[this.currentIndexSignal()] ?? null,
  );

  readonly totalScore = computed(() =>
    this.resultsSignal().reduce((total, result) => total + result.points, 0),
  );

  startSession(
    questions: readonly Question[],
    difficulty: DifficultyLevel = this.selectedDifficultySignal(),
  ): void {
    if (questions.length === 0 || questions.length > QUIZ_SESSION_LENGTH) {
      throw new RangeError(`A session must contain between 1 and ${QUIZ_SESSION_LENGTH} questions`);
    }
    if (!isDifficultyLevel(difficulty)) {
      throw new RangeError(`Unsupported difficulty level: ${String(difficulty)}`);
    }

    this.sessionDifficultySignal.set(difficulty);
    this.questionsSignal.set([...questions]);
    this.currentIndexSignal.set(0);
    this.resultsSignal.set([]);
    this.prepareQuestion(questions[0]);
    this.phaseSignal.set('QUESTION');
  }

  setDistanceKm(distanceKm: number): void {
    this.assertQuestionPhase();
    const question = this.requireDistanceQuestion();
    if (!Number.isFinite(distanceKm) || distanceKm < 0) {
      throw new RangeError('distanceKm must be finite and greater than or equal to zero');
    }

    this.currentDistanceKmSignal.set(
      Math.min(question.scale.maxKm, Math.max(question.scale.minKm, distanceKm)),
    );
  }

  setSelectedUnit(unit: DistanceUnit): void {
    this.selectedUnitSignal.set(unit);
  }

  setSpeedKmS(speedKmS: number): void {
    this.assertQuestionPhase();
    const question = this.requireSpeedQuestion();
    if (!Number.isFinite(speedKmS) || speedKmS < 0) {
      throw new RangeError('speedKmS must be finite and greater than or equal to zero');
    }

    this.currentSpeedKmSSignal.set(
      Math.min(question.scale.maxKmS, Math.max(question.scale.minKmS, speedKmS)),
    );
  }

  setSelectedSpeedUnit(unit: SpeedUnit): void {
    this.selectedSpeedUnitSignal.set(unit);
  }

  setSelectedDifficulty(difficulty: DifficultyLevel): void {
    if (!isDifficultyLevel(difficulty)) {
      throw new RangeError(`Unsupported difficulty level: ${String(difficulty)}`);
    }
    this.selectedDifficultySignal.set(difficulty);
  }

  answer(answer: QuizAnswer): QuizResult {
    this.assertQuestionPhase();
    const question = this.currentQuestion();
    if (question === null) {
      throw new Error('Cannot answer without an active question');
    }
    if (answer.kind !== question.kind) {
      throw new TypeError(
        `Answer kind "${answer.kind}" does not match question kind "${question.kind}"`,
      );
    }

    const result = this.createResult(question, answer);
    this.resultsSignal.update((results) => [...results, result]);
    this.phaseSignal.set('REVEAL');
    return result;
  }

  next(): void {
    if (this.phaseSignal() !== 'REVEAL') {
      throw new Error('A question can only be advanced from REVEAL');
    }
    if (this.currentIndexSignal() >= this.questionsSignal().length - 1) {
      throw new Error('The final question must be finished');
    }

    const nextIndex = this.currentIndexSignal() + 1;
    this.currentIndexSignal.set(nextIndex);
    this.prepareQuestion(this.questionsSignal()[nextIndex]);
    this.phaseSignal.set('QUESTION');
  }

  finish(): void {
    if (
      this.phaseSignal() !== 'REVEAL' ||
      this.currentIndexSignal() !== this.questionsSignal().length - 1
    ) {
      throw new Error('Only the final revealed question can finish a session');
    }
    this.phaseSignal.set('SUMMARY');
  }

  backToMenu(): void {
    this.phaseSignal.set('WELCOME');
    this.questionsSignal.set([]);
    this.currentIndexSignal.set(0);
    this.resultsSignal.set([]);
    this.currentDistanceKmSignal.set(0);
    this.currentSpeedKmSSignal.set(0);
    this.selectedUnitSignal.set('km');
    this.selectedSpeedUnitSignal.set('km_s');
  }

  private createResult(question: Question, answer: QuizAnswer): QuizResult {
    switch (question.kind) {
      case 'distance': {
        if (answer.kind !== 'distance') {
          throw new TypeError('Distance questions require a distance answer');
        }
        const scoring = scoreGuess(answer.km, question.targetKm);
        this.currentDistanceKmSignal.set(
          Math.min(question.scale.maxKm, Math.max(question.scale.minKm, answer.km)),
        );
        return this.buildResult(question, answer, scoring.score, scoring);
      }
      case 'speed': {
        if (answer.kind !== 'speed') {
          throw new TypeError('Speed questions require a speed answer');
        }
        return this.buildResult(
          question,
          answer,
          scoreSpeed(answer.kmS, question.targetKmS),
          scoreGuess(answer.kmS, question.targetKmS),
        );
      }
      case 'choice': {
        if (answer.kind !== 'choice') {
          throw new TypeError('Choice questions require a choice answer');
        }
        return this.buildResult(
          question,
          answer,
          scoreChoice(answer.index, question.correctIndex),
          null,
        );
      }
      case 'what-if': {
        if (answer.kind !== 'what-if') {
          throw new TypeError('What-if questions require a what-if answer');
        }
        return this.buildResult(
          question,
          answer,
          scoreChoice(answer.index, question.correctIndex),
          null,
        );
      }
    }
  }

  private buildResult(
    question: Question,
    answer: QuizAnswer,
    score: number,
    scoring: ScoringResult | null,
  ): QuizResult {
    return {
      questionId: question.id,
      kind: question.kind,
      answer,
      score,
      points: applyScoreMultiplier(score, this.scoreMultiplier()),
      scoring,
    };
  }

  private prepareQuestion(question: Question): void {
    switch (question.kind) {
      case 'distance':
        this.currentDistanceKmSignal.set(question.scale.minKm);
        this.selectedUnitSignal.set(question.defaultUnit);
        return;
      case 'speed':
        this.currentSpeedKmSSignal.set(question.scale.minKmS);
        this.selectedSpeedUnitSignal.set(question.defaultUnit);
        return;
      default:
        return;
    }
  }

  private requireDistanceQuestion(): DistanceQuestion {
    const question = this.currentQuestion();
    if (question?.kind !== 'distance') {
      throw new TypeError('The current question is not a distance question');
    }
    return question;
  }

  private requireSpeedQuestion(): SpeedQuestion {
    const question = this.currentQuestion();
    if (question?.kind !== 'speed') {
      throw new TypeError('The current question is not a speed question');
    }
    return question;
  }

  private assertQuestionPhase(): void {
    if (this.phaseSignal() !== 'QUESTION') {
      throw new Error('This action is only available during QUESTION');
    }
  }
}
