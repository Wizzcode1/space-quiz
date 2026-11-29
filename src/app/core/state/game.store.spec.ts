import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ROUND_1 } from '../data/rounds.data';
import { GameStore } from './game.store';

describe('GameStore', () => {
  it('starts Round 1 in the guessing phase', () => {
    const store = TestBed.runInInjectionContext(() => new GameStore());

    expect(store.round).toBe(ROUND_1);
    expect(store.phase()).toBe('GUESSING');
    expect(store.currentDistanceKm()).toBe(ROUND_1.minDistanceKm);
    expect(store.selectedUnit()).toBe('km');
    expect(store.lastResult()).toBeNull();
  });

  it('clamps and updates distances within the round scale', () => {
    const store = TestBed.runInInjectionContext(() => new GameStore());

    store.setDistanceKm(1);
    expect(store.currentDistanceKm()).toBe(15_000);

    store.setDistanceKm(384_400);
    expect(store.currentDistanceKm()).toBe(384_400);

    store.setDistanceKm(9_000_000);
    expect(store.currentDistanceKm()).toBe(5_000_000);

    expect(() => store.setDistanceKm(Number.NaN)).toThrow(RangeError);
  });

  it('submits a guess and exposes the scoring result', () => {
    const store = TestBed.runInInjectionContext(() => new GameStore());

    store.setDistanceKm(384_400);
    const result = store.submitGuess();

    expect(store.phase()).toBe('REVEAL');
    expect(store.lastResult()).toEqual(result);
    expect(result?.score).toBe(1000);
  });

  it('does not resubmit a guess after reveal', () => {
    const store = TestBed.runInInjectionContext(() => new GameStore());
    store.setDistanceKm(384_400);
    const firstResult = store.submitGuess();
    store.setDistanceKm(15_000);

    expect(store.submitGuess()).toBe(firstResult);
    expect(store.lastResult()?.score).toBe(1000);
  });

  it('updates the selected unit and resets the round', () => {
    const store = TestBed.runInInjectionContext(() => new GameStore());
    store.setSelectedUnit('earth_diameters');
    store.setDistanceKm(384_400);
    store.submitGuess();

    store.resetRound();

    expect(store.phase()).toBe('GUESSING');
    expect(store.currentDistanceKm()).toBe(15_000);
    expect(store.selectedUnit()).toBe('km');
    expect(store.lastResult()).toBeNull();
  });
});
