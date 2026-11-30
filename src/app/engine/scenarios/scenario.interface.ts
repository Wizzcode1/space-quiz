import type * as THREE from 'three';
import type { ScenarioPresetId } from '../../core/questions/question.model';
import type { Timeline } from '../anim/timeline';

export type ScenarioParams = Readonly<Record<string, number | string>>;

export interface ScenarioContext {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly timeline: Timeline;
  readonly prefersReducedMotion: () => boolean;
}

export interface ScenarioPreset {
  build(params: ScenarioParams): void | Promise<void>;
  playSetup(): void | Promise<void>;
  playOutcome(): void | Promise<void>;
  skip(): void;
  dispose(): void;
}

export type Scenario = ScenarioPreset;
export type ScenarioPresetFactory = (context: ScenarioContext) => ScenarioPreset;
export type ScenarioPresetModule =
  | { readonly default: ScenarioPresetFactory }
  | { readonly createScenarioPreset: ScenarioPresetFactory };
export type ScenarioPresetLoader = () => Promise<ScenarioPresetModule>;
export type ScenarioPresetRegistration = readonly [ScenarioPresetId, ScenarioPresetLoader];

export function scenarioPresetFactory(module: ScenarioPresetModule): ScenarioPresetFactory {
  if ('default' in module) {
    return module.default;
  }
  return module.createScenarioPreset;
}
