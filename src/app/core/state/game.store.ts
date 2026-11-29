import { Injectable, signal } from '@angular/core';
import { ROUND_1, type RoundDefinition } from '../data/rounds.data';
import { type DistanceUnit } from '../math/unit-converter';
import { scoreGuess, type ScoringResult } from '../math/scoring';

export type GamePhase = 'GUESSING' | 'REVEAL';

@Injectable({ providedIn: 'root' })
export class GameStore {
  readonly round: Readonly<RoundDefinition> = ROUND_1;

  private readonly phaseSignal = signal<GamePhase>('GUESSING');
  private readonly currentDistanceKmSignal =
    signal<number>(ROUND_1.minDistanceKm);
  private readonly selectedUnitSignal =
    signal<DistanceUnit>('km');
  private readonly lastResultSignal =
    signal<ScoringResult | null>(null);

  readonly phase = this.phaseSignal.asReadonly();
  readonly currentDistanceKm = this.currentDistanceKmSignal.asReadonly();
  readonly selectedUnit = this.selectedUnitSignal.asReadonly();
  readonly lastResult = this.lastResultSignal.asReadonly();

  setDistanceKm(distanceKm: number): void {
    if (!Number.isFinite(distanceKm) || distanceKm < 0) {
      throw new RangeError(
        'distanceKm must be finite and greater than or equal to zero',
      );
    }

    this.currentDistanceKmSignal.set(
      Math.min(
        this.round.maxDistanceKm,
        Math.max(this.round.minDistanceKm, distanceKm),
      ),
    );
  }

  setSelectedUnit(unit: DistanceUnit): void {
    this.selectedUnitSignal.set(unit);
  }

  submitGuess(): ScoringResult | null {
    if (this.phaseSignal() === 'REVEAL') {
      return this.lastResultSignal();
    }

    const result = scoreGuess(
      this.currentDistanceKmSignal(),
      this.round.targetDistanceKm,
    );
    this.lastResultSignal.set(result);
    this.phaseSignal.set('REVEAL');
    return result;
  }

  resetRound(): void {
    this.phaseSignal.set('GUESSING');
    this.currentDistanceKmSignal.set(this.round.minDistanceKm);
    this.selectedUnitSignal.set('km');
    this.lastResultSignal.set(null);
  }
}
