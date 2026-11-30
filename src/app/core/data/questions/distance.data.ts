import type { DistanceQuestion } from '../../questions/question.model';

export const D01: Readonly<DistanceQuestion> = {
  id: 'D01',
  kind: 'distance',
  category: 'earth-moon',
  difficulty: 1,
  prompt: 'Jak daleko jest Księżyc od Ziemi?',
  explanation:
    'Średnia odległość Ziemi od Księżyca wynosi około 384 400 km. Światło pokonuje tę drogę w około 1,3 sekundy.',
  source: 'https://science.nasa.gov/moon/facts/',
  bodies: [
    {
      id: 'earth',
      name: 'Ziemia',
      kind: 'planet',
      radiusKm: 6_371,
      color: '#238b83',
    },
    {
      id: 'moon',
      name: 'Księżyc',
      kind: 'moon',
      radiusKm: 1_737,
      color: '#999da6',
    },
  ],
  targetKm: 384_400,
  scale: { minKm: 15_000, maxKm: 5_000_000 },
  defaultUnit: 'km',
};

export const DISTANCE_QUESTIONS: readonly Readonly<DistanceQuestion>[] = [D01];
