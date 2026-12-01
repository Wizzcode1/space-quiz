import { describe, expect, it, vi } from 'vitest';
import type { ScenarioContext, ScenarioPreset } from './scenario.interface';
import { ScenarioPresetRegistry, scenarioPresetRegistry } from './scenario-registry';

const context = {} as ScenarioContext;

function fakePreset(): ScenarioPreset {
  return {
    build: vi.fn(),
    playSetup: vi.fn(),
    playOutcome: vi.fn(),
    skip: vi.fn(),
    dispose: vi.fn(),
  };
}

describe('ScenarioPresetRegistry', () => {
  it('fetches a preset chunk only when it is first needed and reuses it afterwards', async () => {
    const factory = vi.fn(fakePreset);
    const loader = vi.fn(async () => ({ createScenarioPreset: factory }));
    const registry = new ScenarioPresetRegistry([['impact', loader]]);

    expect(loader).not.toHaveBeenCalled();
    const first = await registry.load('impact', context);
    const second = await registry.load('impact', context);

    expect(loader).toHaveBeenCalledOnce();
    expect(factory).toHaveBeenCalledTimes(2);
    expect(first).not.toBe(second);
  });

  it('retries a chunk whose download failed', async () => {
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ createScenarioPreset: fakePreset });
    const registry = new ScenarioPresetRegistry([['impact', loader]]);

    await expect(registry.load('impact', context)).rejects.toThrow('offline');
    await expect(registry.load('impact', context)).resolves.toBeDefined();
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('registers every built-in preset behind a lazy loader', () => {
    for (const id of [
      'binary-merger',
      'tidal-disruption',
      'stellar-collapse',
      'orbit-change',
      'impact',
      'flyby',
      'galaxy-merger',
      'lensing',
      'expansion',
      'particle-burst',
      'event-horizon',
      'drop-test',
      'rotation-stop',
    ] as const) {
      expect(scenarioPresetRegistry.has(id)).toBe(true);
    }
  });
});
