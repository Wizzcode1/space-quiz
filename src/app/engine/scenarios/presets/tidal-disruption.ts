import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom } from './preset-utils';

const STREAM_PARTICLES = 720;

class TidalDisruptionPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly blackHole = new THREE.Group();
  private readonly star: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly stream: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly disk: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:tidal-disruption';
    this.blackHole.name = 'tidal-disruption:black-hole';
    const eventHorizon = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 36, 24),
      new THREE.MeshBasicMaterial({ color: 0x000108 }),
    );
    this.blackHole.add(eventHorizon);

    this.star = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 36, 24),
      new THREE.MeshBasicMaterial({ color: 0xffbd78, transparent: true }),
    );
    this.star.name = 'tidal-disruption:star';

    const random = seededRandom(0x71d4);
    const positions = new Float32Array(STREAM_PARTICLES * 3);
    for (let index = 0; index < STREAM_PARTICLES; index++) {
      const progress = index / (STREAM_PARTICLES - 1);
      const angle = -Math.PI * 0.8 + progress * Math.PI * 2.25;
      const radius = 1.35 + progress * 3.8 + random() * 0.45;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = Math.sin(angle) * radius * 0.32;
      positions[index * 3 + 2] = (random() - 0.5) * (0.15 + progress * 0.55);
    }
    const streamGeometry = new THREE.BufferGeometry();
    streamGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.stream = new THREE.Points(
      streamGeometry,
      new THREE.PointsMaterial({
        color: 0xffb46b,
        size: 0.075,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.stream.name = 'tidal-disruption:stream';

    this.disk = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 4.15, 96),
      new THREE.MeshBasicMaterial({
        color: 0xff9b4f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    this.disk.name = 'tidal-disruption:accretion-disk';
    this.disk.rotation.x = -Math.PI / 2.7;
    this.root.add(this.blackHole, this.star, this.stream, this.disk);
  }

  build(_params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Tidal disruption preset is already built');
    }
    this.built = true;
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 7.2, 14);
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
    this.stopTensionLoop = this.context.timeline.loop(2.6, (progress) => {
      const pulse = 0.5 - Math.cos(progress * Math.PI * 2) * 0.5;
      this.star.scale.x = 1.65 + pulse * 0.12;
      this.star.scale.y = 0.74 - pulse * 0.04;
      this.star.scale.z = 0.74 - pulse * 0.04;
      this.stream.material.opacity = pulse * 0.08;
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      2.2,
      (progress) => {
        const stretch = easeInOutCubic(progress);
        this.star.position.x = 1.2 - progress * 0.35;
        this.star.scale.set(1.65 + stretch * 2.2, 0.74 - stretch * 0.58, 0.74 - stretch * 0.58);
        this.star.material.opacity = 1 - stretch * 0.45;
        this.stream.material.opacity = stretch * 0.8;
        this.stream.scale.setScalar(0.25 + stretch * 0.75);
        this.root.rotation.z = progress * 0.18;
      },
      easeOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    await this.context.timeline.tween(2.1, (progress) => {
      this.star.visible = progress < 1;
      this.star.material.opacity = Math.max(0, 0.55 - progress * 0.55);
      this.stream.material.opacity = 0.8 - progress * 0.18;
      this.disk.material.opacity = progress * 0.72;
      this.disk.scale.setScalar(0.55 + progress * 0.45);
      this.stream.rotation.z = progress * Math.PI * 0.55;
    });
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
    const distance = 7.2 - progress * 5.4;
    this.star.position.set(distance, 0.35, 0);
    this.star.scale.set(1 + progress * 0.65, 1 - progress * 0.26, 1 - progress * 0.26);
    this.star.visible = true;
    this.star.material.opacity = 1;
    this.stream.material.opacity = progress * 0.04;
    this.stream.scale.setScalar(0.25);
    this.disk.material.opacity = 0;
    this.root.rotation.z = 0;
  }

  private setFinalState(): void {
    this.star.visible = false;
    this.stream.material.opacity = 0.62;
    this.stream.scale.setScalar(1);
    this.stream.rotation.z = Math.PI * 0.55;
    this.disk.material.opacity = 0.72;
    this.disk.scale.setScalar(1);
    this.root.rotation.z = 0.18;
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
      throw new Error('Tidal disruption preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed tidal disruption preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new TidalDisruptionPreset(context);

export default createScenarioPreset;
