import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import type { ScenarioPresetId } from '../../../core/questions/question.model';
import { Timeline } from '../../anim/timeline';
import type { ScenarioContext, ScenarioParams, ScenarioPreset } from '../scenario.interface';
import { scenarioPresetRegistry } from '../scenario-registry';

interface PresetHarness {
  readonly context: ScenarioContext;
  readonly scene: THREE.Scene;
  readonly timeline: Timeline;
  preset: ScenarioPreset | null;
}

const harnesses: PresetHarness[] = [];

afterEach(() => {
  harnesses.splice(0).forEach((harness) => {
    harness.preset?.dispose();
    harness.timeline.dispose();
  });
});

function createContext(): PresetHarness {
  const scene = new THREE.Scene();
  const timeline = new Timeline({ reducedMotion: true });
  const context: ScenarioContext = {
    scene,
    camera: new THREE.PerspectiveCamera(),
    renderer: {} as THREE.WebGLRenderer,
    timeline,
    prefersReducedMotion: () => true,
  };
  const harness = { context, scene, timeline, preset: null };
  harnesses.push(harness);
  return harness;
}

async function loadPreset(
  id: ScenarioPresetId,
  params: ScenarioParams = {},
): Promise<PresetHarness> {
  const harness = createContext();
  harness.preset = await scenarioPresetRegistry.load(id, harness.context);
  await harness.preset.build(params);
  return harness;
}

describe('extreme physics scenario presets', () => {
  it.each([
    ['binary-merger', { variant: 'bh-bh' }],
    ['tidal-disruption', {}],
    ['stellar-collapse', { variant: 'core-collapse' }],
  ] as const)('registers and plays %s', async (id, params) => {
    expect(scenarioPresetRegistry.has(id)).toBe(true);
    const harness = await loadPreset(id, params);

    expect(harness.scene.children).toHaveLength(1);
    await harness.preset!.playSetup();
    await harness.preset!.playOutcome();
    expect(harness.scene.getObjectByName(`scenario:${id}`)).toBeDefined();

    harness.preset!.dispose();
    harness.preset = null;
    expect(harness.scene.children).toHaveLength(0);
  });

  it.each(['bh-bh', 'ns-ns'])('supports the %s binary merger variant', async (variant) => {
    const harness = await loadPreset('binary-merger', { variant });
    await harness.preset!.playSetup();
    await harness.preset!.playOutcome();

    const particles = harness.scene.getObjectByName('binary-merger:kilonova-particles');
    expect(particles?.visible).toBe(variant === 'ns-ns');
  });

  it.each(['core-collapse', 'type-ia', 'planetary-nebula', 'ignition'])(
    'supports the %s stellar collapse variant',
    async (variant) => {
      const harness = await loadPreset('stellar-collapse', { variant });
      await harness.preset!.playSetup();
      harness.preset!.skip();

      const star = harness.scene.getObjectByName('stellar-collapse:star');
      const remnant = harness.scene.getObjectByName('stellar-collapse:remnant');
      expect(star?.visible).toBe(variant === 'ignition');
      expect(remnant?.visible).toBe(variant === 'planetary-nebula' || variant === 'core-collapse');
    },
  );

  it('rejects unsupported variants before attaching a scene', async () => {
    const harness = createContext();
    harness.preset = await scenarioPresetRegistry.load('binary-merger', harness.context);

    expect(() => harness.preset!.build({ variant: 'invalid' })).toThrow(
      'Unsupported binary merger variant',
    );
    expect(harness.scene.children).toHaveLength(0);
  });
});

describe('orbital mechanics scenario presets', () => {
  it.each([
    ['orbit-change', { variant: 'central-disappearance' }],
    ['impact', {}],
    ['flyby', { variant: 'gravity-assist' }],
    ['galaxy-merger', {}],
  ] as const)('registers and plays %s', async (id, params) => {
    expect(scenarioPresetRegistry.has(id)).toBe(true);
    const harness = await loadPreset(id, params);

    await harness.preset!.playSetup();
    await harness.preset!.playOutcome();
    expect(harness.scene.getObjectByName(`scenario:${id}`)).toBeDefined();

    harness.preset!.dispose();
    harness.preset = null;
    expect(harness.scene.children).toHaveLength(0);
  });

  it.each(['central-disappearance', 'spiral-infall', 'tidal-shift'])(
    'supports the %s orbit change variant',
    async (variant) => {
      const harness = await loadPreset('orbit-change', { variant });
      await harness.preset!.playSetup();
      harness.preset!.skip();

      const central = harness.scene.getObjectByName('orbit-change:central-body');
      const tidalBulge = harness.scene.getObjectByName('orbit-change:tidal-bulge');
      expect(harness.scene.getObjectByName('scenario:orbit-change')?.userData).toMatchObject({
        centralDisappearanceDelaySeconds: 500,
      });
      expect(central?.visible).toBe(variant !== 'central-disappearance');
      expect(tidalBulge?.visible).toBe(variant === 'tidal-shift');
    },
  );

  it.each(['gravity-assist', 'comet', 'ring-crossing'])(
    'supports the %s flyby variant',
    async (variant) => {
      const harness = await loadPreset('flyby', { variant });

      const tail = harness.scene.getObjectByName('flyby:comet-tail');
      const rings = harness.scene.getObjectByName('flyby:planet-rings');
      expect(tail?.visible).toBe(variant === 'comet');
      expect(rings?.visible).toBe(variant === 'ring-crossing');
    },
  );

  it('leaves a persistent debris field after an impact is skipped', async () => {
    const harness = await loadPreset('impact');
    harness.preset!.skip();

    const ejecta = harness.scene.getObjectByName('impact:ejecta') as THREE.Points;
    const dust = harness.scene.getObjectByName('impact:dust-cloud') as THREE.Points;
    expect(ejecta.material).toBeInstanceOf(THREE.PointsMaterial);
    expect((ejecta.material as THREE.PointsMaterial).opacity).toBeGreaterThan(0);
    expect((dust.material as THREE.PointsMaterial).opacity).toBeGreaterThan(0);
  });

  it('ends galaxy merger as an elliptical remnant with tidal tails', async () => {
    const harness = await loadPreset('galaxy-merger');
    harness.preset!.skip();

    expect(harness.scene.getObjectByName('galaxy-merger:first-galaxy')?.visible).toBe(false);
    expect(harness.scene.getObjectByName('galaxy-merger:second-galaxy')?.visible).toBe(false);
    const remnant = harness.scene.getObjectByName(
      'galaxy-merger:elliptical-remnant',
    ) as THREE.Points;
    expect((remnant.material as THREE.PointsMaterial).opacity).toBeGreaterThan(0);
  });

  it.each([
    ['orbit-change', 'invalid'],
    ['flyby', 'invalid'],
  ] as const)('rejects unsupported %s variants', async (id, variant) => {
    const harness = createContext();
    harness.preset = await scenarioPresetRegistry.load(id, harness.context);

    expect(() => harness.preset!.build({ variant })).toThrow();
    expect(harness.scene.children).toHaveLength(0);
  });
});
