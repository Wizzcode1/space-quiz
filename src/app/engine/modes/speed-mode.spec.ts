import { afterEach, describe, expect, it } from 'vitest';
import type { SpeedQuestion } from '../../core/questions/question.model';
import { SpeedMode } from './speed-mode';

const question: SpeedQuestion = {
  id: 'S01',
  kind: 'speed',
  category: 'earth-moon',
  difficulty: 1,
  prompt: 'Jak szybko obraca się Ziemia?',
  explanation: 'Na równiku Ziemia porusza się z prędkością około 0,465 km/s.',
  source: 'https://science.nasa.gov/earth/',
  preset: 'rotating-body',
  subject: {
    id: 'earth',
    name: 'Ziemia',
    kind: 'planet',
    radiusKm: 6_371,
    color: '#238b83',
  },
  targetKmS: 0.465,
  scale: { minKmS: 0.01, maxKmS: 10 },
  defaultUnit: 'km_s',
};

const modes: SpeedMode[] = [];

afterEach(() => {
  modes.splice(0).forEach((mode) => mode.dispose());
});

function createMode(initialNormalized = 0): SpeedMode {
  const mode = new SpeedMode(question, initialNormalized);
  modes.push(mode);
  return mode;
}

describe('SpeedMode', () => {
  it('maps normalized gestures logarithmically through the configured scale', () => {
    const mode = createMode();

    expect(mode.speedKmS).toBe(question.scale.minKmS);
    mode.setNormalizedValue(1);
    expect(mode.speedKmS).toBe(question.scale.maxKmS);
    mode.setNormalizedValue(0.5);
    expect(mode.speedKmS).toBeCloseTo(Math.sqrt(0.01 * 10));
  });

  it('accepts speed values and clamps them to the question scale', () => {
    const mode = createMode();

    mode.setSpeedKmS(100);
    expect(mode.normalized).toBe(1);
    mode.setSpeedKmS(0);
    expect(mode.normalized).toBe(0);
  });

  it('supports a zero-speed scale without logarithmic division', () => {
    const mode = new SpeedMode({
      ...question,
      targetKmS: 0.25,
      scale: { minKmS: 0, maxKmS: 1 },
    });
    modes.push(mode);

    mode.setNormalizedValue(0.25);
    expect(mode.speedKmS).toBe(0.25);
    mode.setSpeedKmS(0.75);
    expect(mode.normalized).toBe(0.75);
  });

  it('exposes the fixed one-hour time compression', () => {
    const mode = createMode();

    expect(mode.timeCompression).toBe(3_600);
    expect(mode.timeCompressionLabel).toBe('1 s = 1 h');
  });

  it('rejects invalid scales', () => {
    expect(
      () =>
        new SpeedMode({
          ...question,
          targetKmS: 2,
          scale: { minKmS: 10, maxKmS: 1 },
        }),
    ).toThrow(RangeError);
  });

  it('creates all supported speed presets with preset-specific compression', () => {
    const orbiting = new SpeedMode({ ...question, preset: 'orbiting-body' });
    const linear = new SpeedMode({ ...question, preset: 'linear-flyby' });
    modes.push(orbiting, linear);

    expect(orbiting.timeCompression).toBeGreaterThan(0);
    expect(orbiting.timeCompressionLabel).toMatch(/^1 s = /);
    expect(linear.timeCompression).toBeGreaterThan(0);
    expect(linear.timeCompressionLabel).toMatch(/^1 s = /);
  });
});
