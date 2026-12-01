import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom } from './preset-utils';

const GALAXY_STARS = 900;
const ELLIPSE_STARS = 1_600;

class GalaxyMergerPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly firstGalaxy = new THREE.Group();
  private readonly secondGalaxy = new THREE.Group();
  private readonly firstStars: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly secondStars: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly tails: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly elliptical: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:galaxy-merger';
    this.firstGalaxy.name = 'galaxy-merger:first-galaxy';
    this.secondGalaxy.name = 'galaxy-merger:second-galaxy';
    this.firstStars = this.createGalaxyStars(0x6a1a, 0x98bfff, GALAXY_STARS);
    this.secondStars = this.createGalaxyStars(0xb2d7, 0xf2bcff, GALAXY_STARS);
    this.firstGalaxy.add(this.firstStars);
    this.secondGalaxy.add(this.secondStars);

    this.tails = this.createTidalTails();
    this.elliptical = this.createEllipticalGalaxy();
    this.root.add(this.firstGalaxy, this.secondGalaxy, this.tails, this.elliptical);
  }

  build(_params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Galaxy merger preset is already built');
    }
    this.built = true;
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 5.5, 17);
    this.context.camera.lookAt(0, 0, 0);
    this.context.camera.near = 0.1;
    this.context.camera.far = 70;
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
    this.stopTensionLoop = this.context.timeline.loop(2.8, (progress) => {
      const pulse = 0.5 - Math.cos(progress * Math.PI * 2) * 0.5;
      this.firstGalaxy.position.y = pulse * 0.12;
      this.secondGalaxy.position.y = -pulse * 0.12;
      this.firstGalaxy.rotation.z = 0.7 + progress * 0.22;
      this.secondGalaxy.rotation.z = -0.85 - progress * 0.24;
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      3.8,
      (progress) => this.setOutcomeState(progress),
      easeOutCubic,
    );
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

  private createGalaxyStars(
    seed: number,
    color: number,
    count: number,
  ): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
    const random = seededRandom(seed);
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index++) {
      const arm = index % 3;
      const radius = Math.pow(random(), 0.7) * 2.3;
      const angle =
        radius * 4.1 + arm * ((Math.PI * 2) / 3) + (random() - 0.5) * (0.22 + radius * 0.04);
      positions[index * 3] = Math.cos(angle) * radius + (random() - 0.5) * 0.1;
      positions[index * 3 + 1] = (random() - 0.5) * 0.18;
      positions[index * 3 + 2] = Math.sin(angle) * radius + (random() - 0.5) * 0.1;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color,
        size: 0.07,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
  }

  private createTidalTails(): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
    const random = seededRandom(0x7a11);
    const count = 720;
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index++) {
      const side = index % 2 === 0 ? -1 : 1;
      const progress = index / count;
      positions[index * 3] = side * (1.4 + progress * 6.8 + (random() - 0.5) * 0.65);
      positions[index * 3 + 1] = side * (0.5 + Math.sin(progress * Math.PI) * 2.2);
      positions[index * 3 + 2] = (random() - 0.5) * (0.3 + progress * 1.1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: 0xc5c5ff,
        size: 0.06,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    points.name = 'galaxy-merger:tidal-tails';
    return points;
  }

  private createEllipticalGalaxy(): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
    const random = seededRandom(0xe11e);
    const positions = new Float32Array(ELLIPSE_STARS * 3);
    for (let index = 0; index < ELLIPSE_STARS; index++) {
      const radius = Math.pow(random(), 0.45) * 3.2;
      const longitude = random() * Math.PI * 2;
      const cosine = random() * 2 - 1;
      const sine = Math.sqrt(1 - cosine * cosine);
      positions[index * 3] = Math.cos(longitude) * sine * radius;
      positions[index * 3 + 1] = cosine * radius * 0.7;
      positions[index * 3 + 2] = Math.sin(longitude) * sine * radius * 0.52;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color: 0xf2d7ff,
        size: 0.075,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    points.name = 'galaxy-merger:elliptical-remnant';
    return points;
  }

  private setSetupState(progress: number): void {
    const separation = 5.1 - progress * 1.65;
    this.firstGalaxy.position.set(-separation, 0.3, 0);
    this.secondGalaxy.position.set(separation, -0.3, 0);
    this.firstGalaxy.rotation.y = progress * 0.8;
    this.secondGalaxy.rotation.y = -progress * 1.1;
    this.firstGalaxy.rotation.z = 0.2 + progress * 0.5;
    this.secondGalaxy.rotation.z = -0.2 - progress * 0.65;
    this.firstStars.material.opacity = 0.92;
    this.secondStars.material.opacity = 0.92;
    this.tails.material.opacity = progress * 0.04;
    this.elliptical.material.opacity = 0;
    this.elliptical.scale.setScalar(0.45);
  }

  private setOutcomeState(progress: number): void {
    const merge = easeInOutCubic(progress);
    this.firstGalaxy.position.set(-3.45 * (1 - merge), 0.3 * (1 - merge), 0);
    this.secondGalaxy.position.set(3.45 * (1 - merge), -0.3 * (1 - merge), 0);
    this.firstGalaxy.rotation.z = 0.7 + progress * Math.PI * 0.65;
    this.secondGalaxy.rotation.z = -0.85 - progress * Math.PI * 0.72;
    this.firstGalaxy.scale.setScalar(1 + progress * 0.2);
    this.secondGalaxy.scale.setScalar(1 + progress * 0.2);
    this.firstStars.material.opacity = (1 - progress) * 0.88;
    this.secondStars.material.opacity = (1 - progress) * 0.88;
    this.tails.material.opacity = Math.sin(progress * Math.PI) * 0.76;
    this.tails.rotation.z = progress * 0.25;
    this.elliptical.material.opacity = Math.max(0, progress - 0.28) * 1.18;
    this.elliptical.scale.set(
      0.45 + progress * 0.62,
      0.45 + progress * 0.52,
      0.45 + progress * 0.55,
    );
    this.elliptical.rotation.z = progress * 0.3;
  }

  private setFinalState(): void {
    this.setOutcomeState(1);
    this.firstGalaxy.visible = false;
    this.secondGalaxy.visible = false;
    this.tails.material.opacity = 0.12;
    this.elliptical.material.opacity = 0.85;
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
      throw new Error('Galaxy merger preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed galaxy merger preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new GalaxyMergerPreset(context);

export default createScenarioPreset;
