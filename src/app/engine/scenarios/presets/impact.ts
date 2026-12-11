import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom, stringParam } from './preset-utils';

const DEBRIS_COUNT = 560;
const DUST_COUNT = 760;

type ImpactTarget = 'earth' | 'moon' | 'asteroid';

const TARGET_COLORS: Readonly<Record<ImpactTarget, { surface: number; dust: number }>> = {
  earth: { surface: 0x2f6fd1, dust: 0xb58b72 },
  moon: { surface: 0x9da1a8, dust: 0xb4b8bf },
  asteroid: { surface: 0x8e654b, dust: 0xb58b72 },
};

const PROJECTILE_COLORS: Readonly<Record<'rock' | 'probe', number>> = {
  rock: 0xb9a58d,
  probe: 0xd9e2ef,
};

class ImpactPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly target: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly projectile: THREE.Mesh<THREE.IcosahedronGeometry, THREE.MeshBasicMaterial>;
  private readonly flash: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly shockwave: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly ejecta: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly dust: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:impact';
    this.target = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 40, 28),
      new THREE.MeshBasicMaterial({ color: 0x8e654b }),
    );
    this.target.name = 'impact:target';

    this.projectile = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.26, 1),
      new THREE.MeshBasicMaterial({ color: 0xb9a58d }),
    );
    this.projectile.name = 'impact:projectile';

    this.flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0xfff2bd,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.flash.name = 'impact:flash';
    this.flash.position.set(1.12, 0.66, 1.24);

    this.shockwave = new THREE.Mesh(
      new THREE.RingGeometry(0.34, 0.48, 72),
      new THREE.MeshBasicMaterial({
        color: 0xffb15d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.shockwave.name = 'impact:shockwave';
    this.shockwave.position.set(1.12, 0.66, 1.29);

    this.ejecta = this.createParticles(0x91d4, DEBRIS_COUNT, 0.1, 0xe3a16a, 'impact:ejecta');
    this.dust = this.createParticles(0x1a9a, DUST_COUNT, 0.13, 0xb58b72, 'impact:dust-cloud');
    this.root.add(this.target, this.projectile, this.flash, this.shockwave, this.ejecta, this.dust);
  }

  build(params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Impact preset is already built');
    }
    this.built = true;
    const target = stringParam(params, ['target', 'body'], 'earth');
    const targetColors =
      target === 'moon' || target === 'asteroid' ? TARGET_COLORS[target] : TARGET_COLORS.earth;
    this.target.material.color.setHex(targetColors.surface);
    this.dust.material.color.setHex(targetColors.dust);
    const projectile = stringParam(params, ['projectile'], 'rock');
    this.projectile.material.color.setHex(
      projectile === 'probe' ? PROJECTILE_COLORS.probe : PROJECTILE_COLORS.rock,
    );
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 3.1, 11.5);
    this.context.camera.lookAt(0, 0, 0);
    this.context.camera.near = 0.1;
    this.context.camera.far = 45;
    this.context.camera.updateProjectionMatrix();
    this.setSetupState(0);
  }

  async playSetup(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      3.2,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.stopTensionLoop = this.context.timeline.loop(1.2, (progress) => {
      const pulse = 0.5 - Math.cos(progress * Math.PI * 2) * 0.5;
      this.projectile.scale.setScalar(1 - pulse * 0.1);
      this.projectile.rotation.y = progress * Math.PI * 2;
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      0.38,
      (progress) => {
        const hit = easeInOutCubic(progress);
        this.projectile.position.lerpVectors(
          new THREE.Vector3(1.7, 1.05, 1.9),
          new THREE.Vector3(1.12, 0.66, 1.24),
          hit,
        );
        this.projectile.scale.setScalar(1 - hit * 0.72);
        this.flash.material.opacity = Math.sin(progress * Math.PI) * 0.95;
        this.flash.scale.setScalar(0.25 + progress * 2.2);
      },
      easeOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.projectile.visible = false;
    await this.context.timeline.tween(2.7, (progress) => {
      this.flash.material.opacity = (1 - progress) * 0.42;
      this.flash.scale.setScalar(2.45 + progress * 2.2);
      this.shockwave.scale.setScalar(0.2 + progress * 7.2);
      this.shockwave.material.opacity = (1 - progress) * 0.68;
      this.ejecta.scale.setScalar(0.12 + progress * 3.9);
      this.ejecta.material.opacity = (1 - progress * 0.35) * 0.9;
      this.ejecta.position.set(1.12, 0.66, 1.24);
      this.dust.scale.setScalar(0.05 + progress * 5.3);
      this.dust.material.opacity = (1 - progress * 0.48) * 0.64;
      this.dust.position.set(1.12, 0.66, 1.1);
      this.target.rotation.z = Math.sin(progress * Math.PI) * 0.025;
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

  private createParticles(
    seed: number,
    count: number,
    size: number,
    color: number,
    name: string,
  ): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
    const random = seededRandom(seed);
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index++) {
      const angle = random() * Math.PI * 2;
      const elevation = random() * Math.PI * 0.44;
      const distance = 0.2 + Math.pow(random(), 1.4);
      positions[index * 3] = Math.cos(angle) * Math.cos(elevation) * distance;
      positions[index * 3 + 1] = Math.sin(elevation) * distance;
      positions[index * 3 + 2] = Math.sin(angle) * Math.cos(elevation) * distance;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color,
        size,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    particles.name = name;
    return particles;
  }

  private setSetupState(progress: number): void {
    const approach = easeInOutCubic(progress);
    this.projectile.visible = true;
    this.projectile.position.lerpVectors(
      new THREE.Vector3(6.2, 4.1, 4.4),
      new THREE.Vector3(1.7, 1.05, 1.9),
      approach,
    );
    this.projectile.scale.setScalar(1);
    this.projectile.rotation.set(progress * 1.8, progress * 4.2, progress);
    this.target.rotation.y = progress * 0.18;
    this.flash.material.opacity = 0;
    this.shockwave.material.opacity = 0;
    this.ejecta.material.opacity = 0;
    this.ejecta.scale.setScalar(0.1);
    this.dust.material.opacity = 0;
    this.dust.scale.setScalar(0.05);
  }

  private setFinalState(): void {
    this.projectile.visible = false;
    this.flash.visible = false;
    this.shockwave.scale.setScalar(7.4);
    this.shockwave.material.opacity = 0.14;
    this.ejecta.scale.setScalar(4.02);
    this.ejecta.material.opacity = 0.58;
    this.ejecta.position.set(1.12, 0.66, 1.24);
    this.dust.scale.setScalar(5.35);
    this.dust.material.opacity = 0.33;
    this.dust.position.set(1.12, 0.66, 1.1);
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
      throw new Error('Impact preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed impact preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) => new ImpactPreset(context);

export default createScenarioPreset;
