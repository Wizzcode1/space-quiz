import type { SceneManager } from '../scene-manager';

export interface RoundMode {
  initialize(sceneManager: SceneManager): void;
  update(deltaSeconds: number): void;
  dispose(): void;
}
