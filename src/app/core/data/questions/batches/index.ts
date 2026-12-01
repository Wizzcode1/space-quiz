import type { Question } from '../../../questions/question.model';

/**
 * Rejestr dodatkowych paczek pytań dodawanych przez agentów AI.
 * Każda paczka `batch-NNN-<slug>.data.ts` eksportuje `readonly Question[]`
 * i jest dopisywana tutaj, dzięki czemu bazowe pliki `*.data.ts` pozostają
 * czytelne, a równoległa praca na nowych pytaniach minimalizuje konflikty.
 */
export const QUESTION_BATCHES: readonly (readonly Question[])[] = [];

export const BATCH_QUESTIONS: readonly Question[] = QUESTION_BATCHES.flat();
