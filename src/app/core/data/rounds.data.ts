export interface RoundDefinition {
  id: string;
  title: string;
  targetDistanceKm: number;
  earthRadiusKm: number;
  moonRadiusKm: number;
  minDistanceKm: number;
  maxDistanceKm: number;
}

export const ROUND_1: Readonly<RoundDefinition> = {
  id: 'earth-moon',
  title: 'Earth to Moon',
  targetDistanceKm: 384_400,
  earthRadiusKm: 6_371,
  moonRadiusKm: 1_737,
  minDistanceKm: 15_000,
  maxDistanceKm: 5_000_000,
};

export const ROUNDS: readonly RoundDefinition[] = [ROUND_1];
