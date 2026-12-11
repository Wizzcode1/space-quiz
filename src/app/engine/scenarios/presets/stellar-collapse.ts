import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom, stringParam } from './preset-utils';

type CollapseVariant = 'core-collapse' | 'type-ia' | 'planetary-nebula' | 'ignition';

const PARTICLE_COUNT = 640;

class StellarCollapsePreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly star: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly shell: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly remnant: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly particles: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private variant: CollapseVariant = 'core-collapse';
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:stellar-collapse';
    this.star = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 40, 28),
      new THREE.MeshBasicMaterial({ color: 0xffa45c, transparent: true }),
    );
    this.star.name = 'stellar-collapse:star';

    this.shell = new THREE.Mesh(
      new THREE.SphereGeometry(1, 40, 24),
      new THREE.MeshBasicMaterial({
        color: 0xff775d,
        transparent: true,
        opacity: 0,
        wireframe: true,
        depthWrite: false,
      }),
    );
    this.shell.name = 'stellar-collapse:ejecta-shell';

    this.remnant = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 28, 20),
      new THREE.MeshBasicMaterial({ color: 0xf4fbff }),
    );
    this.remnant.name = 'stellar-collapse:remnant';

    const random = seededRandom(0x57a2);
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    for (let index = 0; index < PARTICLE_COUNT; index++) {
      const longitude = random() * Math.PI * 2;
      const latitude = Math.acos(random() * 2 - 1);
      const radius = 0.65 + random() * 0.5;
      positions[index * 3] = Math.sin(latitude) * Math.cos(longitude) * radius;
      positions[index * 3 + 1] = Math.cos(latitude) * radius;
      positions[index * 3 + 2] = Math.sin(latitude) * Math.sin(longitude) * radius;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xff9a67,
        size: 0.09,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.particles.name = 'stellar-collapse:debris';
    this.root.add(this.star, this.shell, this.remnant, this.particles);
  }

  build(params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Stellar collapse preset is already built');
    }
    this.built = true;
    this.variant = this.resolveVariant(params);
    this.applyVariantColors(stringParam(params, ['body'], ''));
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 1.4, 12.5);
    this.context.camera.lookAt(0, 0, 0);
    this.context.camera.near = 0.1;
    this.context.camera.far = 55;
    this.context.camera.updateProjectionMatrix();
    this.setSetupState(0);
  }

  async playSetup(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      this.variant === 'planetary-nebula' ? 3.4 : 2.8,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.stopTensionLoop = this.context.timeline.loop(1.8, (progress) => {
      const pulse = 0.5 - Math.cos(progress * Math.PI * 2) * 0.5;
      this.star.scale.setScalar((this.variant === 'core-collapse' ? 0.58 : 1) - pulse * 0.04);
      this.star.rotation.z = pulse * 0.025;
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    const collapseDuration = this.variant === 'core-collapse' ? 0.7 : 1.1;
    await this.context.timeline.tween(collapseDuration, (progress) => {
      if (this.variant === 'planetary-nebula') {
        this.star.scale.setScalar(1.1 + progress * 0.6);
        this.shell.material.opacity = progress * 0.08;
        return;
      }
      const compression = this.variant === 'ignition' ? 0.12 : 0.42;
      this.star.scale.setScalar(1 - progress * compression);
      this.star.material.color.setHex(this.variant === 'type-ia' ? 0xfff5d6 : 0xff704e);
    });
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    await this.context.timeline.tween(
      this.variant === 'planetary-nebula' ? 3 : 2.2,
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

  private resolveVariant(params: ScenarioParams): CollapseVariant {
    const variant = stringParam(params, ['variant', 'type'], 'core-collapse');
    if (
      variant === 'core-collapse' ||
      variant === 'core collapse' ||
      variant === 'supernova' ||
      variant === 'type-ii'
    ) {
      return 'core-collapse';
    }
    if (variant === 'type-ia' || variant === 'type ia' || variant === 'ia') {
      return 'type-ia';
    }
    if (
      variant === 'planetary-nebula' ||
      variant === 'planetary nebula' ||
      variant === 'red-giant'
    ) {
      return 'planetary-nebula';
    }
    if (variant === 'ignition' || variant === 'star-ignition' || variant === 'birth') {
      return 'ignition';
    }
    throw new RangeError(`Unsupported stellar collapse variant "${variant}"`);
  }

  private applyVariantColors(body: string): void {
    if (this.variant === 'planetary-nebula') {
      this.star.material.color.setHex(0xe56d49);
      this.shell.material.color.setHex(0x73d4d0);
      this.particles.material.color.setHex(0x79e2dc);
    } else if (this.variant === 'ignition') {
      // A gas cloud by default; a growing Jupiter keeps its banded beige tone until fusion starts.
      this.star.material.color.setHex(body === 'jupiter' ? 0xc79a75 : 0x5e3f67);
      this.shell.material.color.setHex(0xffd17b);
      this.particles.material.color.setHex(0xffbf66);
    } else if (this.variant === 'type-ia') {
      this.star.material.color.setHex(0xf8eee2);
      this.shell.material.color.setHex(0xffd37b);
      this.particles.material.color.setHex(0xffcf86);
    } else {
      this.star.material.color.setHex(0xffa45c);
      this.shell.material.color.setHex(0xff775d);
      this.particles.material.color.setHex(0xff8d64);
    }
  }

  private setSetupState(progress: number): void {
    const initialScale =
      this.variant === 'planetary-nebula' ? 1.35 : this.variant === 'core-collapse' ? 1 : 0.82;
    this.star.scale.setScalar(
      initialScale - (this.variant === 'core-collapse' ? progress * 0.42 : 0),
    );
    this.star.visible = true;
    this.star.material.opacity = 1;
    this.star.rotation.y = progress * 0.6;
    this.shell.scale.setScalar(0.45);
    this.shell.material.opacity = 0;
    this.shell.visible = false;
    this.remnant.visible = this.variant === 'type-ia' || this.variant === 'planetary-nebula';
    this.remnant.scale.setScalar(0.82);
    this.particles.scale.setScalar(0.7);
    this.particles.material.opacity = 0;
  }

  private setOutcomeState(progress: number): void {
    const planetary = this.variant === 'planetary-nebula';
    const ignition = this.variant === 'ignition';
    this.star.scale.setScalar(
      planetary ? 1.7 - progress * 1.3 : ignition ? 0.88 + progress * 0.75 : 0.6 - progress * 0.55,
    );
    this.star.material.opacity = planetary ? 0.58 * (1 - progress) : ignition ? 1 : 1 - progress;
    this.star.visible = ignition || progress < 1;

    this.shell.visible = true;
    this.shell.scale.setScalar(0.45 + progress * (planetary ? 4.1 : 5.1));
    this.shell.material.opacity = (1 - progress) * (planetary ? 0.68 : 0.52);
    this.particles.scale.setScalar(0.65 + progress * (planetary ? 3.1 : 5.4));
    this.particles.material.opacity = (1 - progress * 0.68) * 0.9;
    this.particles.rotation.y = progress * 0.55;

    this.remnant.visible = planetary || this.variant === 'core-collapse';
    this.remnant.scale.setScalar(planetary ? 0.8 : progress * 0.7);
  }

  private setFinalState(): void {
    this.setOutcomeState(1);
    this.star.visible = this.variant === 'ignition';
    this.star.scale.setScalar(this.variant === 'ignition' ? 1.63 : 0.05);
    this.star.material.opacity = this.variant === 'ignition' ? 1 : 0;
    this.shell.visible = true;
    this.shell.scale.setScalar(this.variant === 'planetary-nebula' ? 4.55 : 5.55);
    this.shell.material.opacity = this.variant === 'planetary-nebula' ? 0.34 : 0;
    this.particles.scale.setScalar(this.variant === 'planetary-nebula' ? 3.75 : 6.05);
    this.particles.material.opacity = this.variant === 'planetary-nebula' ? 0.28 : 0.32;
    this.remnant.visible = this.variant === 'planetary-nebula' || this.variant === 'core-collapse';
    this.remnant.scale.setScalar(0.8);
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
      throw new Error('Stellar collapse preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed stellar collapse preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new StellarCollapsePreset(context);

export default createScenarioPreset;
