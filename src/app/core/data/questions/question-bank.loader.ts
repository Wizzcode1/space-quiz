import { Injectable, PendingTasks, inject, signal } from '@angular/core';
import {
  DEFAULT_DIFFICULTY_LEVEL,
  type DifficultyLevel,
  type Question,
} from '../../questions/question.model';

type QuestionBankModule = typeof import('./question-bank');

@Injectable({ providedIn: 'root' })
export class QuestionBankLoader {
  private readonly pendingTasks = inject(PendingTasks);
  private loadedModule: QuestionBankModule | null = null;
  private loadingPromise: Promise<QuestionBankModule> | null = null;

  readonly questionCount = signal<number | null>(null);

  preload(): Promise<QuestionBankModule> {
    if (this.loadedModule !== null) {
      return Promise.resolve(this.loadedModule);
    }
    if (this.loadingPromise !== null) {
      return this.loadingPromise;
    }

    const markComplete = this.pendingTasks.add();
    const promise = import('./question-bank')
      .then((module) => {
        this.loadedModule = module;
        this.questionCount.set(module.ALL_QUESTIONS.length);
        return module;
      })
      .catch((error: unknown) => {
        this.loadingPromise = null;
        throw error;
      })
      .finally(() => {
        markComplete();
      });

    this.loadingPromise = promise;
    return promise;
  }

  pickSession(
    seed: number,
    historyIds: Iterable<string> = [],
    difficulty: DifficultyLevel = DEFAULT_DIFFICULTY_LEVEL,
  ): readonly Question[] | Promise<readonly Question[]> {
    if (this.loadedModule !== null) {
      return this.loadedModule.pickSessionQuestions(seed, historyIds, difficulty);
    }

    return this.preload().then((module) =>
      module.pickSessionQuestions(seed, historyIds, difficulty),
    );
  }
}
