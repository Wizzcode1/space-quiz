import type { Question } from '../../../questions/question.model';
import { BATCH_001_KADET_QUESTIONS } from './batch-001-kadet.data';
import { BATCH_002_ODKRYWCA_QUESTIONS } from './batch-002-odkrywca.data';
import { BATCH_003_EKSPERT_QUESTIONS } from './batch-003-ekspert.data';
import { BATCH_004_ASTROFIZYK_QUESTIONS } from './batch-004-astrofizyk.data';

/**
 * Rejestr dodatkowych paczek pytań dodawanych przez agentów AI.
 * Każda paczka `batch-NNN-<slug>.data.ts` eksportuje `readonly Question[]`
 * i jest dopisywana tutaj, dzięki czemu bazowe pliki `*.data.ts` pozostają
 * czytelne, a równoległa praca na nowych pytaniach minimalizuje konflikty.
 */
export const QUESTION_BATCHES: readonly (readonly Question[])[] = [
  BATCH_001_KADET_QUESTIONS,
  BATCH_002_ODKRYWCA_QUESTIONS,
  BATCH_003_EKSPERT_QUESTIONS,
  BATCH_004_ASTROFIZYK_QUESTIONS,
];

export const BATCH_QUESTIONS: readonly Question[] = QUESTION_BATCHES.flat();
