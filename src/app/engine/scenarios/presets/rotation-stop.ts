import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom } from './preset-utils';

const TAU = Math.PI * 2;
const EARTH_RADIUS = 2.1;
const EQUATOR_SPEED_KM_H = 1670;

interface SurfaceParticle {
  readonly latitude: number;
  readonly baseAngle: number;
  readonly radiusOffset: number;
  readonly speedScale: number;
}

class RotationStopPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly earthGroup = new THREE.Group();
  private readonly earthSphere: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly earthGrid: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly streamParticles: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly particleData: SurfaceParticle[] = [];
  private readonly streamPositions: Float32Array;
  private setupAngle = 0;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:rotation-stop';
    this.root.userData['equatorSpeedKmH'] = EQUATOR_SPEED_KM_H;
    this.earthGroup.name = 'rotation-stop:earth';

    this.earthSphere = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS, 36, 24),
      new THREE.MeshBasicMaterial({ color: 0x1d6ea8 }),
    );
    this.earthSphere.name = 'rotation-stop:earth-surface';

    this.earthGrid = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS * 1.01, 18, 12),
      new THREE.MeshBasicMaterial({
        color: 0x56c785,
        wireframe: true,
        transparent: true,
        opacity: 0.42,
      }),
    );
    this.earthGrid.name = 'rotation-stop:earth-grid';
    this.earthGroup.add(this.earthSphere, this.earthGrid);

    const random = seededRandom(0x1670);
    const particleCount = 320;
    this.streamPositions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index++) {
      const latitude = (random() - 0.5) * Math.PI * 0.72;
      const baseAngle = random() * TAU;
      const radiusOffset = 0.08 + random() * 0.2;
      const speedScale = Math.cos(latitude) * (0.8 + random() * 0.4);
      this.particleData.push({ latitude, baseAngle, radiusOffset, speedScale });
    }
    const streamGeometry = new THREE.BufferGeometry();
    streamGeometry.setAttribute('position', new THREE.BufferAttribute(this.streamPositions, 3));
    this.streamParticles = new THREE.Points(
      streamGeometry,
      new THREE.PointsMaterial({
        color: 0xdff6ff,
        size: 0.14,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.streamParticles.name = 'rotation-stop:eastward-stream';

    this.root.add(this.earthGroup, this.streamParticles);
  }

  build(_params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Rotation stop preset is already built');
    }
    this.built = true;
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 2.2, 11.5);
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
      3.0,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    const baseAngle = this.setupAngle;
    this.stopTensionLoop = this.context.timeline.loop(2.0, (progress) => {
      this.setupAngle = baseAngle + progress * TAU * 0.5;
      this.earthGroup.rotation.y = this.setupAngle;
      this.updateParticles(this.setupAngle, 0);
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    const stopAngle = this.setupAngle;
    await this.context.timeline.tween(
      3.4,
      (progress) => {
        // Earth abruptly brakes to a halt while surface atmosphere/objects surge eastward
        const earthBrake = Math.min(1, progress * 4.5);
        this.earthGroup.rotation.y = stopAngle + easeOutCubic(earthBrake) * 0.12;
        this.updateParticles(stopAngle, progress);
      },
      easeOutCubic,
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
    this.setupAngle = progress * TAU * 1.4;
    this.earthGroup.rotation.y = this.setupAngle;
    this.updateParticles(this.setupAngle, 0);
    this.root.userData['earthStopped'] = false;
  }

  private updateParticles(baseSpinAngle: number, surgeProgress: number): void {
    for (let index = 0; index < this.particleData.length; index++) {
      const item = this.particleData[index];
      const cosLat = Math.cos(item.latitude);
      const sinLat = Math.sin(item.latitude);
      // Eastward rotation corresponds to increasing angle around +Y (right-hand rule: -Z -> +X)
      const angle = item.baseAngle + baseSpinAngle + surgeProgress * TAU * 1.15 * item.speedScale;
      const radialBoost = surgeProgress * 1.35 * item.speedScale;
      const radius = EARTH_RADIUS + item.radiusOffset + radialBoost;

      const offset = index * 3;
      this.streamPositions[offset] = Math.cos(angle) * cosLat * radius;
      this.streamPositions[offset + 1] = sinLat * (EARTH_RADIUS + item.radiusOffset);
      this.streamPositions[offset + 2] = -Math.sin(angle) * cosLat * radius;
    }
    this.streamParticles.geometry.getAttribute('position').needsUpdate = true;
    this.root.userData['earthStopped'] = surgeProgress > 0;
    this.root.userData['eastwardSurge'] = surgeProgress;
  }

  private setFinalState(): void {
    this.earthGroup.rotation.y = this.setupAngle + 0.12;
    this.updateParticles(this.setupAngle, 1);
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
      throw new Error('Rotation stop preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed rotation stop preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new RotationStopPreset(context);

export default createScenarioPreset;
