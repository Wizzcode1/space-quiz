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

  it.each(['star', 'moon-ring', 'comet-planet'])(
    'supports the %s tidal disruption variant',
    async (variant) => {
      const harness = await loadPreset('tidal-disruption', { variant });
      await harness.preset!.playSetup();
      await harness.preset!.playOutcome();

      const central = harness.scene.getObjectByName('tidal-disruption:central-body') as THREE.Mesh;
      const disk = harness.scene.getObjectByName('tidal-disruption:accretion-disk') as THREE.Mesh;
      const centralColor = (central.material as THREE.MeshBasicMaterial).color.getHex();
      expect(centralColor === 0x000108).toBe(variant === 'star');
      expect((disk.material as THREE.MeshBasicMaterial).opacity > 0).toBe(
        variant !== 'comet-planet',
      );
    },
  );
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

  it.each([
    ['earth', 'blue'],
    ['moon', 'grey'],
  ] as const)('paints the %s impact target in a realistic tone', async (target, tone) => {
    const harness = await loadPreset('impact', { target });

    const surface = harness.scene.getObjectByName('impact:target') as THREE.Mesh;
    const { r, g, b } = (surface.material as THREE.MeshBasicMaterial).color;
    if (tone === 'blue') {
      expect(b).toBeGreaterThan(r);
    } else {
      expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(0.08);
    }
  });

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

describe('effects scenario presets', () => {
  it.each([
    ['lensing', {}],
    ['expansion', {}],
    ['particle-burst', { variant: 'water-vacuum' }],
    ['event-horizon', {}],
    ['drop-test', {}],
    ['rotation-stop', {}],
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

  it('builds a gravitational lensing shader that forms an Einstein ring', async () => {
    const harness = await loadPreset('lensing');
    await harness.preset!.playSetup();
    await harness.preset!.playOutcome();

    const plane = harness.scene.getObjectByName('lensing:distortion-plane') as THREE.Mesh;
    expect(plane.material).toBeInstanceOf(THREE.ShaderMaterial);
    const uniforms = (plane.material as THREE.ShaderMaterial).uniforms;
    expect(uniforms['uLensStrength'].value).toBeGreaterThan(1);
    expect((uniforms['uSourceOffset'].value as THREE.Vector2).length()).toBeCloseTo(0, 5);
    const ring = harness.scene.getObjectByName('lensing:einstein-ring') as THREE.Mesh;
    expect((ring.material as THREE.MeshBasicMaterial).opacity).toBeGreaterThan(0.5);
  });

  it('expands the galaxy lattice and redshifts distant galaxies more strongly', async () => {
    const harness = await loadPreset('expansion');
    harness.preset!.skip();

    const root = harness.scene.getObjectByName('scenario:expansion');
    expect(root?.userData['expansionScale']).toBeGreaterThan(2);
    expect(root?.userData['redshiftAmount']).toBe(1);

    const galaxies = harness.scene.getObjectByName('expansion:galaxies') as THREE.Points;
    const positions = galaxies.geometry.getAttribute('position') as THREE.BufferAttribute;
    const colors = galaxies.geometry.getAttribute('color') as THREE.BufferAttribute;

    let nearestIndex = 0;
    let farthestIndex = 0;
    let nearestDist = Infinity;
    let farthestDist = -Infinity;
    for (let index = 0; index < positions.count; index++) {
      const dist = Math.hypot(
        positions.getX(index),
        positions.getY(index),
        positions.getZ(index),
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIndex = index;
      }
      if (dist > farthestDist) {
        farthestDist = dist;
        farthestIndex = index;
      }
    }

    // Farthest galaxy has a higher red-to-blue ratio than the nearest galaxy
    const nearRatio = colors.getX(nearestIndex) / Math.max(0.001, colors.getZ(nearestIndex));
    const farRatio = colors.getX(farthestIndex) / Math.max(0.001, colors.getZ(farthestIndex));
    expect(farRatio).toBeGreaterThan(nearRatio);
  });

  it.each(['water-vacuum', 'cme-aurora', 'pulsar'])(
    'supports the %s particle burst variant',
    async (variant) => {
      const harness = await loadPreset('particle-burst', { variant });
      await harness.preset!.playSetup();
      harness.preset!.skip();

      expect(harness.scene.getObjectByName('particle-burst:water-vacuum')?.visible).toBe(
        variant === 'water-vacuum',
      );
      expect(harness.scene.getObjectByName('particle-burst:cme-aurora')?.visible).toBe(
        variant === 'cme-aurora',
      );
      expect(harness.scene.getObjectByName('particle-burst:pulsar')?.visible).toBe(
        variant === 'pulsar',
      );

      if (variant === 'cme-aurora') {
        const aurora = harness.scene.getObjectByName('particle-burst:aurora-north') as THREE.Mesh;
        expect((aurora.material as THREE.MeshBasicMaterial).opacity).toBeGreaterThan(0.5);
      }
    },
  );

  it('rejects unsupported particle burst variants before attaching a scene', async () => {
    const harness = createContext();
    harness.preset = await scenarioPresetRegistry.load('particle-burst', harness.context);

    expect(() => harness.preset!.build({ variant: 'invalid' })).toThrow(
      'Unsupported particle burst variant',
    );
    expect(harness.scene.children).toHaveLength(0);
  });

  it('freezes and redshifts the infalling object outside the event horizon', async () => {
    const harness = await loadPreset('event-horizon');
    await harness.preset!.playSetup();
    await harness.preset!.playOutcome();

    const root = harness.scene.getObjectByName('scenario:event-horizon');
    const horizonRadius = root?.userData['horizonRadius'] as number;
    const infalling = harness.scene.getObjectByName('event-horizon:infalling-object') as THREE.Mesh;
    const material = infalling.material as THREE.MeshBasicMaterial;

    expect(infalling.position.x).toBeGreaterThan(horizonRadius);
    expect(material.color.r).toBeGreaterThan(material.color.b);
    expect(material.opacity).toBeLessThan(0.5);
  });

  it('drops hammer and feather together to the exact same lunar ground height', async () => {
    const harness = await loadPreset('drop-test');
    await harness.preset!.playSetup();
    await harness.preset!.playOutcome();

    const root = harness.scene.getObjectByName('scenario:drop-test');
    const groundY = root?.userData['groundY'] as number;
    const hammer = harness.scene.getObjectByName('drop-test:hammer')!;
    const feather = harness.scene.getObjectByName('drop-test:feather')!;

    expect(hammer.position.y).toBeCloseTo(groundY, 5);
    expect(feather.position.y).toBeCloseTo(groundY, 5);
    expect(hammer.position.y).toBeCloseTo(feather.position.y, 5);
  });

  it('keeps the landed drop-test pose when the outcome is skipped', async () => {
    const played = await loadPreset('drop-test');
    await played.preset!.playSetup();
    await played.preset!.playOutcome();
    const skipped = await loadPreset('drop-test');
    await skipped.preset!.playSetup();
    skipped.preset!.skip();

    for (const name of ['drop-test:hammer', 'drop-test:feather']) {
      const playedObject = played.scene.getObjectByName(name)!;
      const skippedObject = skipped.scene.getObjectByName(name)!;
      expect(Math.abs(playedObject.rotation.z)).toBeLessThan(0.5);
      expect(skippedObject.rotation.z).toBeCloseTo(playedObject.rotation.z, 5);
    }
  });

  it('continues the pulsar spin from the paused angle into the outcome', async () => {
    const harness = await loadPreset('particle-burst', { variant: 'pulsar' });
    await harness.preset!.playSetup();
    const axis = harness.scene.getObjectByName('particle-burst:pulsar-axis')!;
    const pausedRotation = axis.rotation.y;

    await harness.preset!.playOutcome();

    expect(axis.rotation.y).toBeCloseTo(pausedRotation + Math.PI * 12, 5);
  });

  it('stops Earth rotation while surging surface particles eastward', async () => {
    const harness = await loadPreset('rotation-stop');
    await harness.preset!.playSetup();
    harness.preset!.skip();

    const root = harness.scene.getObjectByName('scenario:rotation-stop');
    expect(root?.userData).toMatchObject({
      equatorSpeedKmH: 1670,
      earthStopped: true,
      eastwardSurge: 1,
    });
  });
});
