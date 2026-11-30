import type { WhatIfQuestion } from '../../core/questions/question.model';
import { Timeline } from '../anim/timeline';
import { ScenarioPresetRegistry, scenarioPresetRegistry } from '../scenarios/scenario-registry';
import type { ScenarioContext, ScenarioPreset } from '../scenarios/scenario.interface';
import type { SceneManager } from '../scene-manager';
import type { RoundMode } from './round-mode.interface';

export type ScenarioPhase =
  'idle' | 'loading' | 'setup' | 'paused' | 'outcome' | 'complete' | 'skipped' | 'disposed';

export class ScenarioMode implements RoundMode {
  readonly ready: Promise<void>;

  private readonly timeline = new Timeline();
  private resolveReady: (() => void) | null = null;
  private rejectReady: ((reason: unknown) => void) | null = null;
  private sceneManager: SceneManager | null = null;
  private preset: ScenarioPreset | null = null;
  private motionPreference: MediaQueryList | null = null;
  private playbackVersion = 0;
  private setupPromise: Promise<void> | null = null;
  private outcomePromise: Promise<void> | null = null;
  private disposed = false;
  private phase: ScenarioPhase = 'idle';

  constructor(
    private readonly question: Readonly<WhatIfQuestion>,
    private readonly registry: ScenarioPresetRegistry = scenarioPresetRegistry,
  ) {
    this.ready = new Promise<void>((resolve, reject) => {
      this.resolveReady = resolve;
      this.rejectReady = reject;
    });
  }

  get currentPhase(): ScenarioPhase {
    return this.phase;
  }

  initialize(sceneManager: SceneManager): void {
    if (this.disposed) {
      throw new Error('Cannot initialize a disposed ScenarioMode');
    }
    if (this.sceneManager !== null) {
      throw new Error('ScenarioMode is already initialized');
    }

    this.sceneManager = sceneManager;
    this.phase = 'loading';
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.timeline.setReducedMotion(this.motionPreference.matches);
      this.motionPreference.addEventListener('change', this.onMotionPreferenceChange);
    }

    const context: ScenarioContext = {
      scene: sceneManager.scene,
      camera: sceneManager.camera,
      renderer: sceneManager.renderer,
      timeline: this.timeline,
      prefersReducedMotion: () => this.timeline.reducedMotion,
    };

    void this.registry
      .load(this.question.scenario, context)
      .then(async (preset) => {
        if (this.disposed) {
          preset.dispose();
          return;
        }
        this.preset = preset;
        await preset.build(this.question.params ?? {});
        if (this.disposed) {
          return;
        }
        if (this.phase === 'skipped') {
          preset.skip();
        } else {
          this.phase = 'idle';
        }
        this.settleReady();
      })
      .catch((error: unknown) => {
        if (!this.disposed) {
          this.phase = 'idle';
        }
        this.rejectReady?.(error);
        this.resolveReady = null;
        this.rejectReady = null;
      });
  }

  playSetup(): Promise<void> {
    this.assertPlayable();
    if (this.setupPromise !== null) {
      return this.setupPromise;
    }

    const operation = this.runSetup();
    this.setupPromise = operation;
    void operation.then(
      () => this.clearSetupPromise(operation),
      () => this.clearSetupPromise(operation),
    );
    return operation;
  }

  playOutcome(): Promise<void> {
    this.assertPlayable();
    if (this.outcomePromise !== null) {
      return this.outcomePromise;
    }

    const operation = this.runOutcome();
    this.outcomePromise = operation;
    void operation.then(
      () => this.clearOutcomePromise(operation),
      () => this.clearOutcomePromise(operation),
    );
    return operation;
  }

  skip(): void {
    if (this.disposed) {
      return;
    }
    ++this.playbackVersion;
    this.timeline.skip();
    this.preset?.skip();
    this.phase = 'skipped';
  }

  update(deltaSeconds: number): void {
    if (this.disposed || this.sceneManager === null) {
      return;
    }
    this.timeline.update(deltaSeconds);
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    ++this.playbackVersion;
    this.phase = 'disposed';
    this.setupPromise = null;
    this.outcomePromise = null;
    this.motionPreference?.removeEventListener('change', this.onMotionPreferenceChange);
    this.motionPreference = null;
    this.timeline.dispose();
    this.preset?.dispose();
    this.preset = null;
    this.sceneManager = null;
    this.settleReady();
  }

  private readonly onMotionPreferenceChange = (event: MediaQueryListEvent): void => {
    this.timeline.setReducedMotion(event.matches);
  };

  private async runSetup(): Promise<void> {
    await this.ready;
    this.assertPlayable();
    if (this.phase === 'paused' || this.phase === 'complete' || this.phase === 'skipped') {
      return;
    }

    const version = ++this.playbackVersion;
    this.phase = 'setup';
    await this.preset!.playSetup();
    if (!this.disposed && version === this.playbackVersion) {
      this.phase = 'paused';
    }
  }

  private async runOutcome(): Promise<void> {
    await this.ready;
    this.assertPlayable();
    if (this.phase !== 'paused') {
      throw new Error('Scenario outcome requires a completed setup');
    }

    const version = ++this.playbackVersion;
    this.phase = 'outcome';
    await this.preset!.playOutcome();
    if (!this.disposed && version === this.playbackVersion) {
      this.phase = 'complete';
    }
  }

  private clearSetupPromise(operation: Promise<void>): void {
    if (this.setupPromise === operation) {
      this.setupPromise = null;
    }
  }

  private clearOutcomePromise(operation: Promise<void>): void {
    if (this.outcomePromise === operation) {
      this.outcomePromise = null;
    }
  }

  private settleReady(): void {
    this.resolveReady?.();
    this.resolveReady = null;
    this.rejectReady = null;
  }

  private assertPlayable(): void {
    if (this.disposed) {
      throw new Error('Cannot play a disposed ScenarioMode');
    }
    if (this.sceneManager === null) {
      throw new Error('Cannot play before ScenarioMode is initialized');
    }
  }
}
