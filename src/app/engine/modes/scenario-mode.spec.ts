import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WhatIfQuestion } from '../../core/questions/question.model';
import type { SceneManager } from '../scene-manager';
import type {
  ScenarioContext,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenarios/scenario.interface';
import { ScenarioPresetRegistry } from '../scenarios/scenario-registry';
import { ScenarioMode } from './scenario-mode';

const question: WhatIfQuestion = {
  id: 'W01',
  kind: 'what-if',
  category: 'solar-system',
  difficulty: 1,
  prompt: 'Co się stanie po zderzeniu?',
  explanation: 'Materia zostanie wyrzucona.',
  source: 'https://example.com/',
  scenario: 'impact',
  params: { mass: 10 },
  options: ['A', 'B', 'C', 'D'],
  correctIndex: 0,
  theory: 'Impuls zostaje zachowany.',
};

const modes: ScenarioMode[] = [];

afterEach(() => {
  modes.splice(0).forEach((mode) => mode.dispose());
});

function sceneManager(): SceneManager {
  return {
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(),
    renderer: {},
  } as unknown as SceneManager;
}

function createHarness(factory: ScenarioPresetFactory) {
  const loader = vi.fn(async () => ({ createScenarioPreset: factory }));
  const registry = new ScenarioPresetRegistry([['impact', loader]]);
  const mode = new ScenarioMode(question, registry);
  modes.push(mode);
  mode.initialize(sceneManager());
  return { mode, loader };
}

describe('ScenarioMode', () => {
  it('loads a registered preset lazily, builds it, and plays both phases', async () => {
    const build = vi.fn();
    const playSetup = vi.fn();
    const playOutcome = vi.fn();
    const preset: ScenarioPreset = {
      build,
      playSetup,
      playOutcome,
      skip: vi.fn(),
      dispose: vi.fn(),
    };
    const { mode, loader } = createHarness(() => preset);

    expect(loader).toHaveBeenCalledOnce();
    await mode.ready;
    expect(build).toHaveBeenCalledWith(question.params);
    expect(mode.currentPhase).toBe('idle');

    await mode.playSetup();
    expect(playSetup).toHaveBeenCalledOnce();
    expect(mode.currentPhase).toBe('paused');
    await mode.playOutcome();
    expect(playOutcome).toHaveBeenCalledOnce();
    expect(mode.currentPhase).toBe('complete');
  });

  it('advances asynchronous setup animation through the render update', async () => {
    let context: ScenarioContext | null = null;
    const playSetup = vi.fn(() => context!.timeline.wait(2));
    const { mode } = createHarness((createdContext) => {
      context = createdContext;
      return {
        build: vi.fn(),
        playSetup,
        playOutcome: vi.fn(),
        skip: vi.fn(),
        dispose: vi.fn(),
      };
    });
    await mode.ready;

    const setup = mode.playSetup();
    await Promise.resolve();
    expect(mode.currentPhase).toBe('setup');
    mode.update(1);
    expect(mode.currentPhase).toBe('setup');
    mode.update(1);
    await setup;
    expect(mode.currentPhase).toBe('paused');
    await expect(mode.playSetup()).resolves.toBeUndefined();
    expect(playSetup).toHaveBeenCalledOnce();
  });

  it('skips an in-flight sequence and disposes the preset once', async () => {
    let context: ScenarioContext | null = null;
    const skip = vi.fn();
    const dispose = vi.fn();
    const { mode } = createHarness((createdContext) => {
      context = createdContext;
      return {
        build: vi.fn(),
        playSetup: () => context!.timeline.wait(5),
        playOutcome: vi.fn(),
        skip,
        dispose,
      };
    });
    await mode.ready;
    const setup = mode.playSetup();
    await Promise.resolve();

    mode.skip();
    await setup;
    expect(mode.currentPhase).toBe('skipped');
    expect(skip).toHaveBeenCalledOnce();

    mode.dispose();
    mode.dispose();
    expect(dispose).toHaveBeenCalledOnce();
  });

  it('creates a separate preset per scene while importing the lazy module once', async () => {
    const contexts: ScenarioContext[] = [];
    const loader = vi.fn(async () => ({
      createScenarioPreset: (context: ScenarioContext) => {
        contexts.push(context);
        return {
          build: vi.fn(),
          playSetup: vi.fn(),
          playOutcome: vi.fn(),
          skip: vi.fn(),
          dispose: vi.fn(),
        };
      },
    }));
    const registry = new ScenarioPresetRegistry([['impact', loader]]);
    const first = new ScenarioMode(question, registry);
    const second = new ScenarioMode(question, registry);
    modes.push(first, second);

    first.initialize(sceneManager());
    second.initialize(sceneManager());
    await Promise.all([first.ready, second.ready]);

    expect(loader).toHaveBeenCalledOnce();
    expect(contexts).toHaveLength(2);
    expect(contexts[0]).not.toBe(contexts[1]);
  });
});
