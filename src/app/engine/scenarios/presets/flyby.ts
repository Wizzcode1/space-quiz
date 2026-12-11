import * as THREE from 'three';
import { easeInOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom, stringParam } from './preset-utils';

type FlybyVariant = 'gravity-assist' | 'comet' | 'ring-crossing';

const PRIMARY_COLORS: Readonly<Record<string, number>> = {
  sun: 0xffd27d,
  mercury: 0x9c968e,
  venus: 0xe6c98f,
  earth: 0x2f6fd1,
  mars: 0xb45a3c,
  jupiter: 0xc79a75,
  saturn: 0xd8c18c,
  uranus: 0x72c5cf,
  neptune: 0x3f6ad8,
};

const DEFAULT_PRIMARY: Readonly<Record<FlybyVariant, string>> = {
  'gravity-assist': 'jupiter',
  comet: 'sun',
  'ring-crossing': 'saturn',
};

class FlybyPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly primary = new THREE.Group();
  private readonly traveler = new THREE.Group();
  private readonly tail: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly rings: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly path: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private variant: FlybyVariant = 'gravity-assist';
  private primaryColor = PRIMARY_COLORS['jupiter'];
  private rockyTraveler = false;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:flyby';
    this.primary.name = 'flyby:primary';
    this.traveler.name = 'flyby:traveler';

    const random = seededRandom(0xf1b7);
    const tailPositions = new Float32Array(420 * 3);
    for (let index = 0; index < 420; index++) {
      const distance = random() * 4.5 + 0.2;
      const spread = 0.03 + distance * 0.08;
      tailPositions[index * 3] = -distance;
      tailPositions[index * 3 + 1] = (random() - 0.5) * spread;
      tailPositions[index * 3 + 2] = (random() - 0.5) * spread;
    }
    const tailGeometry = new THREE.BufferGeometry();
    tailGeometry.setAttribute('position', new THREE.BufferAttribute(tailPositions, 3));
    this.tail = new THREE.Points(
      tailGeometry,
      new THREE.PointsMaterial({
        color: 0x8edcff,
        size: 0.055,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.tail.name = 'flyby:comet-tail';
    this.traveler.add(this.tail);

    this.rings = new THREE.Mesh(
      new THREE.RingGeometry(1.65, 3.2, 80),
      new THREE.MeshBasicMaterial({
        color: 0xcab58b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      }),
    );
    this.rings.name = 'flyby:planet-rings';
    this.rings.rotation.x = -Math.PI / 2.35;
    this.primary.add(this.rings);

    const pathPoints = Array.from({ length: 96 }, (_, index) => this.positionOnPath(index / 95));
    this.path = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pathPoints),
      new THREE.LineBasicMaterial({
        color: 0x7088b7,
        transparent: true,
        opacity: 0.36,
      }),
    );
    this.path.name = 'flyby:trajectory';
    this.root.add(this.primary, this.traveler, this.path);
  }

  build(params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Flyby preset is already built');
    }
    this.built = true;
    this.variant = this.resolveVariant(params);
    const primary = stringParam(params, ['primary', 'body'], DEFAULT_PRIMARY[this.variant]);
    this.primaryColor = Object.prototype.hasOwnProperty.call(PRIMARY_COLORS, primary)
      ? PRIMARY_COLORS[primary]
      : PRIMARY_COLORS[DEFAULT_PRIMARY[this.variant]];
    this.rockyTraveler =
      this.variant === 'comet' || stringParam(params, ['traveler'], 'probe') === 'rock';
    this.createVariantBodies();
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 5.8, 14.5);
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
      3.3,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.stopTensionLoop = this.context.timeline.loop(1.7, (progress) => {
      this.traveler.rotation.z =
        this.tailDirection(this.traveler.position) + Math.sin(progress * Math.PI * 2) * 0.025;
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(3.6, (progress) => {
      const travel = this.variant === 'gravity-assist' ? progress * progress : progress;
      const pathProgress = 0.44 + travel * 0.56;
      this.traveler.position.copy(this.positionOnPath(pathProgress));
      this.traveler.rotation.z = this.tailDirection(this.traveler.position);
      this.path.material.opacity = 0.36 - progress * 0.18;
      if (this.variant === 'gravity-assist') {
        this.traveler.scale.setScalar(1 + progress * 0.22);
      } else if (this.variant === 'comet') {
        this.tail.material.opacity = 0.52 + progress * 0.32;
      } else {
        this.rings.material.opacity = 0.72 - Math.sin(progress * Math.PI) * 0.25;
      }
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

  private resolveVariant(params: ScenarioParams): FlybyVariant {
    const variant = stringParam(params, ['variant', 'type'], 'gravity-assist');
    if (
      variant === 'gravity-assist' ||
      variant === 'gravitational-assist' ||
      variant === 'slingshot'
    ) {
      return 'gravity-assist';
    }
    if (variant === 'comet' || variant === 'sun-comet' || variant === 'solar-flyby') {
      return 'comet';
    }
    if (variant === 'ring-crossing' || variant === 'rings' || variant === 'planet-rings') {
      return 'ring-crossing';
    }
    throw new RangeError(`Unsupported flyby variant "${variant}"`);
  }

  private createVariantBodies(): void {
    const primary = new THREE.Mesh(
      new THREE.SphereGeometry(this.variant === 'comet' ? 1.2 : 1.08, 36, 24),
      new THREE.MeshBasicMaterial({ color: this.primaryColor }),
    );
    primary.name = 'flyby:primary-surface';
    this.primary.add(primary);

    const traveler = new THREE.Mesh(
      this.rockyTraveler
        ? new THREE.IcosahedronGeometry(0.34, 1)
        : new THREE.BoxGeometry(0.55, 0.22, 0.22),
      new THREE.MeshBasicMaterial({
        color:
          this.variant === 'comet'
            ? 0xd4d8dd
            : this.rockyTraveler
              ? 0x9c6b4e
              : 0xe8edf3,
      }),
    );
    traveler.name = 'flyby:traveler-surface';
    this.traveler.add(traveler);

    this.rings.visible = this.variant === 'ring-crossing';
    this.tail.visible = this.variant === 'comet';
  }

  private setSetupState(progress: number): void {
    const pathProgress = progress * 0.44;
    this.traveler.position.copy(this.positionOnPath(pathProgress));
    this.traveler.rotation.z = this.tailDirection(this.traveler.position);
    this.traveler.scale.setScalar(1);
    this.path.material.opacity = 0.36;
    this.primary.rotation.y = progress * 0.25;
  }

  private setFinalState(): void {
    this.traveler.position.copy(this.positionOnPath(1));
    this.traveler.rotation.z = this.tailDirection(this.traveler.position);
    this.traveler.scale.setScalar(this.variant === 'gravity-assist' ? 1.22 : 1);
    this.path.material.opacity = 0.18;
    this.rings.material.opacity = 0.72;
  }

  private positionOnPath(progress: number): THREE.Vector3 {
    const start = new THREE.Vector3(-8.5, -2.1, 0);
    const control = new THREE.Vector3(-0.8, 3.6, 0.4);
    const end = new THREE.Vector3(8.5, 3.8, 0);
    const inverse = 1 - progress;
    return start
      .multiplyScalar(inverse * inverse)
      .add(control.multiplyScalar(2 * inverse * progress))
      .add(end.multiplyScalar(progress * progress));
  }

  private tailDirection(position: THREE.Vector3): number {
    return Math.atan2(position.y, position.x) + (this.variant === 'comet' ? Math.PI : 0);
  }

  private isPlaybackCurrent(version: number): boolean {
    return !this.disposed && version === this.playbackVersion;
  }

  private stopTension(): void {
    this.stopTensionLoop?.();
    this.stopTensionLoop = null;
  }

  private assertBuilt(): void {
    this.assertActive();
    if (!this.built) {
      throw new Error('Flyby preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed flyby preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) => new FlybyPreset(context);

export default createScenarioPreset;
