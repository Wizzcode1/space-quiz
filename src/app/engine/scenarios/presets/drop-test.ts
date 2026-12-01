import * as THREE from 'three';
import { easeInOutCubic, linear } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom } from './preset-utils';

const START_Y = 3.1;
const GROUND_Y = -2.4;
// Upright hammer/feather extend ~0.6 below their group origin, so the surface sits below GROUND_Y.
const SURFACE_Y = GROUND_Y - 0.62;
const LANDED_HAMMER_TILT = 0.14;
const LANDED_FEATHER_TILT = -0.1;
const SETTLED_DUST_OPACITY = 0.18;

class DropTestPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly lunarSurface: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly hammer = new THREE.Group();
  private readonly feather = new THREE.Group();
  private readonly dustCloud: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly dustBasePositions: Float32Array;
  private readonly dustVelocities: Float32Array;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:drop-test';
    this.root.userData['groundY'] = GROUND_Y;

    this.lunarSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 8, 12, 6),
      new THREE.MeshBasicMaterial({
        color: 0x6f7480,
        side: THREE.DoubleSide,
      }),
    );
    this.lunarSurface.name = 'drop-test:lunar-surface';
    this.lunarSurface.rotation.x = -Math.PI / 2;
    this.lunarSurface.position.y = SURFACE_Y;

    const craterRing = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.25, 32),
      new THREE.MeshBasicMaterial({
        color: 0x515661,
        side: THREE.DoubleSide,
      }),
    );
    craterRing.name = 'drop-test:crater';
    craterRing.rotation.x = -Math.PI / 2;
    craterRing.position.set(0.2, SURFACE_Y + 0.02, -0.6);

    // Hammer (handle + metallic head)
    this.hammer.name = 'drop-test:hammer';
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.05, 16),
      new THREE.MeshBasicMaterial({ color: 0xb08a62 }),
    );
    handle.position.y = -0.15;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.28, 0.28),
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1 }),
    );
    head.position.y = 0.38;
    this.hammer.add(handle, head);
    this.hammer.position.set(-1.65, START_Y, 0);

    // Feather (vane + quill)
    this.feather.name = 'drop-test:feather';
    const quill = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.03, 1.15, 10),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    );
    const vane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.95),
      new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
      }),
    );
    vane.position.y = 0.08;
    this.feather.add(quill, vane);
    this.feather.rotation.z = -0.18;
    this.feather.position.set(1.65, START_Y, 0);

    // Subtle lunar dust puff at impact
    const random = seededRandom(0xa15d);
    const dustCount = 96;
    this.dustBasePositions = new Float32Array(dustCount * 3);
    this.dustVelocities = new Float32Array(dustCount * 3);
    const dustPositions = new Float32Array(dustCount * 3);
    for (let index = 0; index < dustCount; index++) {
      const originX = index % 2 === 0 ? -1.65 : 1.65;
      const angle = random() * Math.PI * 2;
      const speed = 0.35 + random() * 0.9;
      this.dustBasePositions[index * 3] = originX;
      this.dustBasePositions[index * 3 + 1] = SURFACE_Y + 0.08;
      this.dustBasePositions[index * 3 + 2] = 0;

      this.dustVelocities[index * 3] = Math.cos(angle) * speed;
      this.dustVelocities[index * 3 + 1] = 0.25 + random() * 0.65;
      this.dustVelocities[index * 3 + 2] = Math.sin(angle) * speed * 0.5;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    this.dustCloud = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        color: 0xcbd5e1,
        size: 0.14,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    this.dustCloud.name = 'drop-test:lunar-dust';

    this.root.add(this.lunarSurface, craterRing, this.hammer, this.feather, this.dustCloud);
  }

  build(_params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Drop test preset is already built');
    }
    this.built = true;
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 0.8, 12.5);
    this.context.camera.lookAt(0, 0.2, 0);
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
      2.2,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.stopTensionLoop = this.context.timeline.loop(2.0, (progress) => {
      const hover = Math.sin(progress * Math.PI * 2) * 0.08;
      this.hammer.position.y = START_Y + hover;
      this.feather.position.y = START_Y + hover;
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    // Uniform gravitational acceleration in vacuum: y(t) = y0 - 0.5 * g * t^2
    await this.context.timeline.tween(
      2.4,
      (progress) => this.setFallState(progress),
      linear,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    await this.context.timeline.tween(
      0.9,
      (progress) => this.setDustState(progress),
      linear,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.setFinalState();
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

  private setSetupState(progress: number): void {
    const y = START_Y - (1 - progress) * 0.35;
    this.hammer.position.set(-1.65, y, 0);
    this.feather.position.set(1.65, y, 0);
    this.hammer.rotation.z = 0;
    this.feather.rotation.z = -0.18;
    this.dustCloud.material.opacity = 0;
  }

  private setFallState(progress: number): void {
    const fallFraction = progress * progress;
    const y = START_Y - (START_Y - GROUND_Y) * fallFraction;
    this.hammer.position.y = y;
    this.feather.position.y = y;
    this.hammer.rotation.z = progress * LANDED_HAMMER_TILT;
    this.feather.rotation.z = -0.18 + progress * (LANDED_FEATHER_TILT + 0.18);
    this.dustCloud.material.opacity = 0;
  }

  private setDustState(progress: number): void {
    const posAttr = this.dustCloud.geometry.getAttribute('position') as THREE.BufferAttribute;
    const posArray = posAttr.array as Float32Array;
    for (let index = 0; index < this.dustBasePositions.length; index += 3) {
      posArray[index] = this.dustBasePositions[index] + this.dustVelocities[index] * progress;
      posArray[index + 1] =
        this.dustBasePositions[index + 1] +
        this.dustVelocities[index + 1] * progress -
        0.4 * progress * progress;
      posArray[index + 2] =
        this.dustBasePositions[index + 2] + this.dustVelocities[index + 2] * progress;
    }
    posAttr.needsUpdate = true;
    this.dustCloud.material.opacity =
      Math.sin(progress * Math.PI) * 0.55 + progress * SETTLED_DUST_OPACITY;
  }

  private setFinalState(): void {
    this.setFallState(1);
    this.setDustState(1);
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
      throw new Error('Drop test preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed drop test preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new DropTestPreset(context);

export default createScenarioPreset;
