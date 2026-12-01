import type { ScenarioPresetId } from '../../core/questions/question.model';
import {
  scenarioPresetFactory,
  type ScenarioContext,
  type ScenarioPreset,
  type ScenarioPresetLoader,
  type ScenarioPresetModule,
  type ScenarioPresetRegistration,
} from './scenario.interface';

export class ScenarioPresetRegistry {
  private readonly loaders = new Map<ScenarioPresetId, ScenarioPresetLoader>();
  private readonly modulePromises = new Map<ScenarioPresetId, Promise<ScenarioPresetModule>>();

  constructor(registrations: readonly ScenarioPresetRegistration[] = []) {
    registrations.forEach(([id, loader]) => this.register(id, loader));
  }

  register(id: ScenarioPresetId, loader: ScenarioPresetLoader): void {
    if (this.loaders.has(id)) {
      throw new Error(`Scenario preset "${id}" is already registered`);
    }
    this.loaders.set(id, loader);
  }

  has(id: ScenarioPresetId): boolean {
    return this.loaders.has(id);
  }

  load(id: ScenarioPresetId, context: ScenarioContext): Promise<ScenarioPreset> {
    const loader = this.loaders.get(id);
    if (loader === undefined) {
      return Promise.reject(new RangeError(`Scenario preset "${id}" is not registered`));
    }

    const pending = this.modulePromises.get(id);
    if (pending !== undefined) {
      return pending.then((module) => scenarioPresetFactory(module)(context));
    }

    const promise = loader();
    this.modulePromises.set(id, promise);
    promise.catch(() => this.modulePromises.delete(id));
    return promise.then((module) => scenarioPresetFactory(module)(context));
  }
}

export const scenarioPresetRegistry = new ScenarioPresetRegistry([
  ['binary-merger', () => import('./presets/binary-merger')],
  ['tidal-disruption', () => import('./presets/tidal-disruption')],
  ['stellar-collapse', () => import('./presets/stellar-collapse')],
  ['orbit-change', () => import('./presets/orbit-change')],
  ['impact', () => import('./presets/impact')],
  ['flyby', () => import('./presets/flyby')],
  ['galaxy-merger', () => import('./presets/galaxy-merger')],
  ['lensing', () => import('./presets/lensing')],
  ['expansion', () => import('./presets/expansion')],
  ['particle-burst', () => import('./presets/particle-burst')],
  ['event-horizon', () => import('./presets/event-horizon')],
  ['drop-test', () => import('./presets/drop-test')],
  ['rotation-stop', () => import('./presets/rotation-stop')],
]);
