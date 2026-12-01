import { describe, expect, it } from 'vitest';
import {
  isBodyRef,
  isChoiceQuestion,
  isDistanceQuestion,
  isQuestion,
  isSpeedQuestion,
  isWhatIfQuestion,
  type BodyRef,
  type ChoiceQuestion,
  type DistanceQuestion,
  type SpeedQuestion,
  type WhatIfQuestion,
} from './question.model';

const earth: BodyRef = {
  id: 'earth',
  name: 'Ziemia',
  kind: 'planet',
  radiusKm: 6_371,
};

const moon: BodyRef = {
  id: 'moon',
  name: 'Księżyc',
  kind: 'moon',
  radiusKm: 1_737.4,
};

const base = {
  id: 'Q01',
  category: 'earth-moon' as const,
  difficulty: 1 as const,
  prompt: 'Pytanie testowe?',
  explanation: 'Pierwsza ciekawostka. Druga ciekawostka.',
  source: 'https://example.com/question',
};

const distanceQuestion: DistanceQuestion = {
  ...base,
  id: 'D01',
  kind: 'distance',
  bodies: [earth, moon],
  targetKm: 384_400,
  scale: { minKm: 15_000, maxKm: 5_000_000 },
  defaultUnit: 'thousand_km',
};

const speedQuestion: SpeedQuestion = {
  ...base,
  id: 'S01',
  kind: 'speed',
  preset: 'rotating-body',
  subject: earth,
  targetKmS: 0.46,
  scale: { minKmS: 0.01, maxKmS: 10 },
  defaultUnit: 'm_s',
};

const choiceQuestion: ChoiceQuestion = {
  ...base,
  id: 'C01',
  kind: 'choice',
  options: ['A', 'B', 'C', 'D'],
  correctIndex: 2,
  showcase: earth,
};

const whatIfQuestion: WhatIfQuestion = {
  ...base,
  id: 'W01',
  kind: 'what-if',
  scenario: 'orbit-change',
  params: { delaySeconds: 500 },
  options: ['A', 'B', 'C', 'D'],
  correctIndex: 1,
  theory: 'Pierwsze zdanie. Drugie zdanie. Trzecie zdanie.',
};

describe('question type guards', () => {
  it('recognizes each question variant', () => {
    expect(isDistanceQuestion(distanceQuestion)).toBe(true);
    expect(isSpeedQuestion(speedQuestion)).toBe(true);
    expect(isChoiceQuestion(choiceQuestion)).toBe(true);
    expect(isWhatIfQuestion(whatIfQuestion)).toBe(true);
    expect(isQuestion(whatIfQuestion)).toBe(true);
  });

  it('rejects missing or malformed variant fields', () => {
    expect(isDistanceQuestion({ ...distanceQuestion, bodies: [earth] })).toBe(false);
    expect(isSpeedQuestion({ ...speedQuestion, targetKmS: Number.NaN })).toBe(false);
    expect(isChoiceQuestion({ ...choiceQuestion, options: ['A', 'B'] })).toBe(false);
    expect(isWhatIfQuestion({ ...whatIfQuestion, correctIndex: 4 })).toBe(false);
    expect(isQuestion({ kind: 'unknown' })).toBe(false);
  });

  it('validates body references and optional numeric data', () => {
    expect(isBodyRef(earth)).toBe(true);
    expect(isBodyRef({ ...earth, radiusKm: -1 })).toBe(false);
    expect(isBodyRef({ ...earth, kind: 'unknown' })).toBe(false);
    expect(isBodyRef({ ...earth, radiusKm: undefined })).toBe(true);
  });

  it('validates optional speed preset configuration fields', () => {
    expect(
      isSpeedQuestion({
        ...speedQuestion,
        preset: 'orbiting-body',
        orbitRadiusKm: 670_900,
        centralBody: { id: 'jupiter', name: 'Jowisz', kind: 'planet', radiusKm: 69_911 },
      }),
    ).toBe(true);
    expect(
      isSpeedQuestion({
        ...speedQuestion,
        latitudeDeg: 52,
      }),
    ).toBe(true);
    expect(isSpeedQuestion({ ...speedQuestion, orbitRadiusKm: 0 })).toBe(false);
    expect(isSpeedQuestion({ ...speedQuestion, latitudeDeg: 95 })).toBe(false);
  });
});
