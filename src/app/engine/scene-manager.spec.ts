import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHOICE_QUESTIONS } from '../core/data/questions/choice.data';
import { D01 } from '../core/data/questions/distance.data';
import { SPEED_QUESTIONS } from '../core/data/questions/speed.data';
import { WHAT_IF_QUESTIONS } from '../core/data/questions/what-if.data';
import { ChoiceMode } from './modes/choice-mode';
import { DistanceMode } from './modes/distance-mode';
import type { RoundMode } from './modes/round-mode.interface';
import { ScenarioMode } from './modes/scenario-mode';
import { SpeedMode } from './modes/speed-mode';
import { SceneManager, type RendererFactory } from './scene-manager';

interface FakeRenderer {
  readonly parameters: THREE.WebGLRendererParameters;
  pixelRatio: number;
  readonly setPixelRatio: ReturnType<typeof vi.fn>;
  readonly render: ReturnType<typeof vi.fn>;
  readonly dispose: ReturnType<typeof vi.fn>;
  readonly forceContextLoss: ReturnType<typeof vi.fn>;
}

let pendingFrames: Map<number, FrameRequestCallback>;
let nextFrameId: number;
let visibility: DocumentVisibilityState;
let renderers: FakeRenderer[];

const createFakeRenderer: RendererFactory = (parameters) => {
  const renderer: FakeRenderer = {
    parameters,
    pixelRatio: 1,
    setPixelRatio: vi.fn((value: number) => {
      renderer.pixelRatio = value;
    }),
    render: vi.fn(),
    dispose: vi.fn(),
    forceContextLoss: vi.fn(),
  };
  renderers.push(renderer);
  return {
    ...renderer,
    getPixelRatio: () => renderer.pixelRatio,
    setClearColor: vi.fn(),
    setSize: vi.fn(),
    getSize: (target: THREE.Vector2) => target.set(390, 844),
  } as unknown as THREE.WebGLRenderer;
};

function setDevicePixelRatio(value: number): void {
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value });
}

function setVisibility(state: DocumentVisibilityState): void {
  visibility = state;
  document.dispatchEvent(new Event('visibilitychange'));
}

function flushFrames(count = 1): void {
  for (let i = 0; i < count; i++) {
    const frames = [...pendingFrames.entries()];
    pendingFrames.clear();
    frames.forEach(([, callback]) => callback(performance.now()));
  }
}

function createManager(): { manager: SceneManager; renderer: FakeRenderer } {
  const manager = new SceneManager(document.createElement('canvas'), createFakeRenderer);
  return { manager, renderer: renderers.at(-1)! };
}

type GpuResource = THREE.BufferGeometry | THREE.Material | THREE.Texture;

function collectGpuResources(scene: THREE.Scene): GpuResource[] {
  const resources = new Set<GpuResource>();
  scene.traverse((object) => {
    if (
      object instanceof THREE.Mesh ||
      object instanceof THREE.Points ||
      object instanceof THREE.Line ||
      object instanceof THREE.Sprite
    ) {
      resources.add(object.geometry);
      const materials: THREE.Material[] = Array.isArray(object.material)
        ? object.material
        : [object.material];
      materials.forEach((material) => {
        resources.add(material);
        Object.values(material)
          .filter((value): value is THREE.Texture => value instanceof THREE.Texture)
          .forEach((texture) => resources.add(texture));
      });
    }
  });
  return [...resources];
}

beforeEach(() => {
  pendingFrames = new Map();
  nextFrameId = 1;
  visibility = 'visible';
  renderers = [];
  setDevicePixelRatio(1);
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => visibility,
  });
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextFrameId++;
    pendingFrames.set(id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => pendingFrames.delete(id));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  Reflect.deleteProperty(document, 'visibilityState');
  Reflect.deleteProperty(window, 'devicePixelRatio');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SceneManager pixel ratio', () => {
  it('caps dense mobile displays at DPR 2 and skips MSAA there', () => {
    setDevicePixelRatio(3);
    const { manager, renderer } = createManager();

    expect(renderer.pixelRatio).toBe(2);
    expect(renderer.parameters.antialias).toBe(false);
    manager.dispose();
  });

  it('keeps antialiasing on low-density displays', () => {
    setDevicePixelRatio(1);
    const { manager, renderer } = createManager();

    expect(renderer.pixelRatio).toBe(1);
    expect(renderer.parameters.antialias).toBe(true);
    manager.dispose();
  });

  it('lowers the pixel ratio when frames keep missing the 60 FPS budget', () => {
    setDevicePixelRatio(2);
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const { manager, renderer } = createManager();
    manager.start();

    for (let i = 0; i < 400; i++) {
      now += 1000 / 30;
      flushFrames();
    }

    expect(renderer.pixelRatio).toBe(1);
    manager.dispose();
  });
});

describe('SceneManager visibility handling', () => {
  it('pauses rendering while the page is hidden and resumes when visible again', () => {
    const { manager, renderer } = createManager();
    manager.start();
    flushFrames(2);
    expect(renderer.render).toHaveBeenCalledTimes(2);

    setVisibility('hidden');
    expect(manager.rendering).toBe(false);
    expect(pendingFrames.size).toBe(0);
    flushFrames(3);
    expect(renderer.render).toHaveBeenCalledTimes(2);

    setVisibility('visible');
    expect(manager.rendering).toBe(true);
    flushFrames();
    expect(renderer.render).toHaveBeenCalledTimes(3);
    manager.dispose();
  });

  it('does not restart a loop that was stopped while hidden', () => {
    const { manager } = createManager();
    manager.start();
    setVisibility('hidden');
    manager.stop();
    setVisibility('visible');

    expect(manager.rendering).toBe(false);
    expect(pendingFrames.size).toBe(0);
    manager.dispose();
  });

  it('defers a start requested while hidden until the page becomes visible', () => {
    visibility = 'hidden';
    const { manager } = createManager();
    manager.start();
    expect(manager.rendering).toBe(false);

    setVisibility('visible');
    expect(manager.rendering).toBe(true);
    manager.dispose();
  });

  it('does not pass the hidden time as a frame delta after resuming', () => {
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const { manager } = createManager();
    const deltas: number[] = [];
    manager.onFrame((delta) => deltas.push(delta));
    manager.start();
    now += 16;
    flushFrames();

    setVisibility('hidden');
    now += 60_000;
    setVisibility('visible');
    now += 16;
    flushFrames();

    expect(deltas).toHaveLength(2);
    expect(deltas[1]).toBeCloseTo(0.016, 5);
    manager.dispose();
  });

  it('stops listening for visibility changes after dispose', () => {
    const { manager } = createManager();
    manager.start();
    manager.dispose();
    setVisibility('hidden');
    setVisibility('visible');

    expect(manager.rendering).toBe(false);
    expect(pendingFrames.size).toBe(0);
  });
});

describe('SceneManager lifecycle over a 5-question session', () => {
  it('releases every GPU resource, frame request and listener after each question', async () => {
    const choiceWithShowcase = CHOICE_QUESTIONS.find((question) => question.showcase !== undefined);
    const secondSpeedPreset = SPEED_QUESTIONS.find(
      (question) => question.preset !== SPEED_QUESTIONS[0].preset,
    );
    expect(choiceWithShowcase).toBeDefined();
    expect(secondSpeedPreset).toBeDefined();

    const createModes: (() => RoundMode)[] = [
      () => new DistanceMode(D01, D01.scale.minKm),
      () => new SpeedMode(SPEED_QUESTIONS[0]),
      () => new ChoiceMode(choiceWithShowcase!),
      () => new SpeedMode(secondSpeedPreset!),
      () => new ScenarioMode(WHAT_IF_QUESTIONS[0]),
    ];
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');
    const sharedSpriteGeometry = new THREE.Sprite().geometry;

    for (const createMode of createModes) {
      const { manager, renderer } = createManager();
      const mode = createMode();
      mode.initialize(manager);
      manager.onFrame((delta) => mode.update(delta));
      manager.start();
      if (mode instanceof ScenarioMode) {
        await mode.ready;
      }
      flushFrames(3);

      const resources = collectGpuResources(manager.scene).filter(
        // three.js shares one module-level quad between all sprites; it is not a per-question allocation.
        (resource) => resource !== sharedSpriteGeometry,
      );
      expect(resources.length).toBeGreaterThan(2);
      const disposed = new Set<object>();
      resources.forEach((resource) =>
        resource.addEventListener('dispose', () => disposed.add(resource)),
      );

      mode.dispose();
      manager.dispose();

      expect(resources.filter((resource) => !disposed.has(resource))).toEqual([]);
      expect(manager.scene.children).toHaveLength(0);
      expect(manager.rendering).toBe(false);
      expect(pendingFrames.size).toBe(0);
      expect(renderer.dispose).toHaveBeenCalledOnce();
      expect(renderer.forceContextLoss).toHaveBeenCalledOnce();
    }

    const visibilityCalls = (spy: typeof added) =>
      spy.mock.calls.filter(([type]) => type === 'visibilitychange').length;
    expect(visibilityCalls(added)).toBe(createModes.length);
    expect(visibilityCalls(removed)).toBe(createModes.length);
  });
});
