import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, stringParam } from './preset-utils';

type OrbitChangeVariant = 'central-disappearance' | 'spiral-infall' | 'tidal-shift';
type OrbitSystem = 'sun-earth' | 'earth-moon' | 'earth-satellite' | 'mars-phobos' | 'compact-binary';

interface OrbitSystemStyle {
  readonly centralColor: number;
  readonly centralRadius: number;
  readonly satelliteColor: number;
  readonly satelliteScale: number;
}

const ORBIT_SYSTEMS: Readonly<Record<OrbitSystem, OrbitSystemStyle>> = {
  'sun-earth': {
    centralColor: 0xffcf73,
    centralRadius: 1.05,
    satelliteColor: 0x2f6fd1,
    satelliteScale: 1,
  },
  'earth-moon': {
    centralColor: 0x2f6fd1,
    centralRadius: 1.25,
    satelliteColor: 0xa8acb5,
    satelliteScale: 1,
  },
  'earth-satellite': {
    centralColor: 0x2f6fd1,
    centralRadius: 1.25,
    satelliteColor: 0xd9e2ec,
    satelliteScale: 0.42,
  },
  'mars-phobos': {
    centralColor: 0xb45a3c,
    centralRadius: 1.15,
    satelliteColor: 0x8a7f74,
    satelliteScale: 0.5,
  },
  'compact-binary': {
    centralColor: 0xb8e8ff,
    centralRadius: 0.72,
    satelliteColor: 0xb8e8ff,
    satelliteScale: 1.1,
  },
};

const DEFAULT_SYSTEMS: Readonly<Record<OrbitChangeVariant, OrbitSystem>> = {
  'central-disappearance': 'sun-earth',
  'spiral-infall': 'earth-satellite',
  'tidal-shift': 'earth-moon',
};

const TAU = Math.PI * 2;
const CENTRAL_DISAPPEARANCE_DELAY_SECONDS = 8 * 60 + 20;

class OrbitChangePreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly central = new THREE.Group();
  private readonly satellite: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly tidalBulge: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly orbitTrail: THREE.LineLoop<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private variant: OrbitChangeVariant = 'central-disappearance';
  private system: OrbitSystemStyle = ORBIT_SYSTEMS['sun-earth'];
  private playbackVersion = 0;
  private setupAngle = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:orbit-change';
    this.root.userData['centralDisappearanceDelaySeconds'] = CENTRAL_DISAPPEARANCE_DELAY_SECONDS;
    this.central.name = 'orbit-change:central-body';

    this.satellite = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x67b7d8 }),
    );
    this.satellite.name = 'orbit-change:satellite';

    this.tidalBulge = new THREE.Mesh(
      new THREE.SphereGeometry(1.08, 36, 24),
      new THREE.MeshBasicMaterial({
        color: 0x3fc5df,
        transparent: true,
        opacity: 0,
        wireframe: true,
        depthWrite: false,
      }),
    );
    this.tidalBulge.name = 'orbit-change:tidal-bulge';

    const points = Array.from({ length: 144 }, (_, index) => {
      const angle = (index / 144) * TAU;
      return new THREE.Vector3(Math.cos(angle) * 4.4, Math.sin(angle) * 4.4, 0);
    });
    this.orbitTrail = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({
        color: 0x7889a8,
        transparent: true,
        opacity: 0.42,
      }),
    );
    this.orbitTrail.name = 'orbit-change:orbit-trail';
    this.root.add(this.central, this.satellite, this.tidalBulge, this.orbitTrail);
  }

  build(params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Orbit change preset is already built');
    }
    this.built = true;
    this.variant = this.resolveVariant(params);
    this.system = ORBIT_SYSTEMS[this.resolveSystem(params)];
    this.satellite.material.color.setHex(this.system.satelliteColor);
    this.createCentralBody();
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 6.5, 13.5);
    this.context.camera.lookAt(0, 0, 0);
    this.context.camera.near = 0.1;
    this.context.camera.far = 60;
    this.context.camera.updateProjectionMatrix();
    this.setSetupState(0);
  }

  async playSetup(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      3.5,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    const pauseAngle = this.setupAngle;
    this.stopTensionLoop = this.context.timeline.loop(2.8, (progress) => {
      this.setupAngle = pauseAngle + progress * TAU * 0.24;
      this.setOrbitPosition(this.setupAngle);
      if (this.variant === 'tidal-shift') {
        this.tidalBulge.scale.y = 0.88 + Math.sin(progress * TAU) * 0.04;
      }
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      this.variant === 'central-disappearance' ? 1.1 : 2.6,
      (progress) => this.setOutcomeState(progress),
      this.variant === 'central-disappearance' ? easeInOutCubic : easeOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    if (this.variant === 'central-disappearance') {
      await this.context.timeline.tween(2.6, (progress) => {
        const travel = easeOutCubic(progress);
        const tangent = new THREE.Vector3(-Math.sin(this.setupAngle), Math.cos(this.setupAngle), 0);
        const start = new THREE.Vector3(
          Math.cos(this.setupAngle) * 4.4,
          Math.sin(this.setupAngle) * 4.4,
          0,
        );
        this.satellite.position.copy(start).addScaledVector(tangent, travel * 7.5);
        this.orbitTrail.material.opacity = (1 - travel) * 0.28;
      });
    }
  }

  skip(): void {
    if (this.disposed) {
      return;
    }
    ++this.playbackVersion;
    this.stopTension();
    this.context.timeline.skip();
    this.setFinalState();
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    ++this.playbackVersion;
    this.stopTension();
    disposeObject(this.root);
  }

  private resolveVariant(params: ScenarioParams): OrbitChangeVariant {
    const variant = stringParam(params, ['variant', 'type'], 'central-disappearance');
    if (
      variant === 'central-disappearance' ||
      variant === 'sun-disappearance' ||
      variant === 'light-delay'
    ) {
      return 'central-disappearance';
    }
    if (variant === 'spiral-infall' || variant === 'spiral' || variant === 'decay') {
      return 'spiral-infall';
    }
    if (variant === 'tidal-shift' || variant === 'tides' || variant === 'tidal') {
      return 'tidal-shift';
    }
    throw new RangeError(`Unsupported orbit change variant "${variant}"`);
  }

  private resolveSystem(params: ScenarioParams): OrbitSystem {
    const system = stringParam(params, ['system', 'bodies'], DEFAULT_SYSTEMS[this.variant]);
    return Object.prototype.hasOwnProperty.call(ORBIT_SYSTEMS, system)
      ? (system as OrbitSystem)
      : DEFAULT_SYSTEMS[this.variant];
  }

  private createCentralBody(): void {
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(this.system.centralRadius, 36, 24),
      new THREE.MeshBasicMaterial({
        color: this.system.centralColor,
        transparent: true,
      }),
    );
    body.name = 'orbit-change:primary-surface';
    this.central.add(body);
  }

  private setSetupState(progress: number): void {
    const totalAngle = progress * TAU * 0.78;
    this.setupAngle = totalAngle;
    this.central.visible = true;
    this.central.scale.setScalar(1);
    this.central.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.material.opacity = 1;
      }
    });
    this.setOrbitPosition(totalAngle);
    this.satellite.visible = true;
    this.satellite.scale.setScalar(this.system.satelliteScale);
    this.orbitTrail.visible = this.variant !== 'tidal-shift';
    this.orbitTrail.material.opacity = 0.42;
    this.tidalBulge.visible = this.variant === 'tidal-shift';
    this.tidalBulge.material.opacity = this.variant === 'tidal-shift' ? 0.34 : 0;
    this.tidalBulge.scale.set(1.28, 0.88, 0.88);
  }

  private setOutcomeState(progress: number): void {
    if (this.variant === 'central-disappearance') {
      this.central.scale.setScalar(1 - progress * 0.32);
      this.central.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.material.opacity = 1 - progress;
        }
      });
      this.setOrbitPosition(this.setupAngle);
      return;
    }
    if (this.variant === 'spiral-infall') {
      const radius = 4.4 - easeInOutCubic(progress) * 3.65;
      const angle = this.setupAngle + progress * TAU * 2.7;
      this.satellite.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      this.satellite.scale.setScalar(this.system.satelliteScale * (1 - progress * 0.22));
      this.orbitTrail.material.opacity = (1 - progress) * 0.42;
      return;
    }

    this.central.rotation.y = progress * TAU * 0.8;
    this.tidalBulge.rotation.y = this.central.rotation.y;
    this.tidalBulge.scale.set(1.28 + progress * 0.42, 0.88 - progress * 0.14, 0.88);
    this.tidalBulge.material.opacity = 0.34 + progress * 0.38;
    this.satellite.position.set(
      Math.cos(this.setupAngle + progress * 0.7) * 4.4,
      Math.sin(this.setupAngle + progress * 0.7) * 4.4,
      0,
    );
  }

  private setFinalState(): void {
    this.setOutcomeState(1);
    if (this.variant === 'central-disappearance') {
      this.central.visible = false;
      const tangent = new THREE.Vector3(-Math.sin(this.setupAngle), Math.cos(this.setupAngle), 0);
      this.satellite.position
        .set(Math.cos(this.setupAngle) * 4.4, Math.sin(this.setupAngle) * 4.4, 0)
        .addScaledVector(tangent, 7.5);
    }
  }

  private setOrbitPosition(angle: number): void {
    this.satellite.position.set(Math.cos(angle) * 4.4, Math.sin(angle) * 4.4, 0);
  }

  private stopTension(): void {
    this.stopTensionLoop?.();
    this.stopTensionLoop = null;
  }

  private isPlaybackCurrent(version: number): boolean {
    return !this.disposed && version === this.playbackVersion;
  }

  private assertBuilt(): void {
    this.assertActive();
    if (!this.built) {
      throw new Error('Orbit change preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed orbit change preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new OrbitChangePreset(context);

export default createScenarioPreset;
