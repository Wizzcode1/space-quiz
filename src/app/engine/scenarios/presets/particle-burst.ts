import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom, stringParam } from './preset-utils';

type ParticleBurstVariant = 'water-vacuum' | 'cme-aurora' | 'pulsar';

const TAU = Math.PI * 2;
const SETUP_DROPLET_SCALE = 1.05;

class ParticleBurstPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly waterGroup = new THREE.Group();
  private readonly cmeGroup = new THREE.Group();
  private readonly pulsarGroup = new THREE.Group();

  // Water in vacuum objects
  private readonly waterDroplet: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly vaporCloud: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly iceCrystals: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly vaporDirections: Float32Array;
  private readonly iceDirections: Float32Array;

  // CME -> Aurora objects
  private readonly earth: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly magnetosphere = new THREE.Group();
  private readonly cmeParticles: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly cmeBasePositions: Float32Array;
  private readonly auroraNorth: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly auroraSouth: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;

  // Pulsar objects
  private readonly pulsarAxis = new THREE.Group();
  private readonly pulsarBeamPivot = new THREE.Group();
  private readonly pulsarStar: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly beamNorth: THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial>;
  private readonly beamSouth: THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial>;
  private readonly pulsarParticles: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly accretionDisk: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;

  private variant: ParticleBurstVariant = 'water-vacuum';
  private outcomePulsarRotation = 0;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:particle-burst';
    this.waterGroup.name = 'particle-burst:water-vacuum';
    this.cmeGroup.name = 'particle-burst:cme-aurora';
    this.pulsarGroup.name = 'particle-burst:pulsar';

    const random = seededRandom(0x9a71);

    // --- Water in vacuum ---
    this.waterDroplet = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 28, 20),
      new THREE.MeshBasicMaterial({
        color: 0x4fc3f7,
        transparent: true,
        opacity: 0.92,
      }),
    );
    this.waterDroplet.name = 'particle-burst:water-droplet';

    const vaporCount = 260;
    this.vaporDirections = new Float32Array(vaporCount * 3);
    const vaporPositions = new Float32Array(vaporCount * 3);
    for (let index = 0; index < vaporCount; index++) {
      const theta = random() * TAU;
      const phi = Math.acos(2 * random() - 1);
      const speed = 1.4 + random() * 2.8;
      this.vaporDirections[index * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      this.vaporDirections[index * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      this.vaporDirections[index * 3 + 2] = Math.cos(phi) * speed;
    }
    const vaporGeometry = new THREE.BufferGeometry();
    vaporGeometry.setAttribute('position', new THREE.BufferAttribute(vaporPositions, 3));
    this.vaporCloud = new THREE.Points(
      vaporGeometry,
      new THREE.PointsMaterial({
        color: 0xbde8ff,
        size: 0.16,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.vaporCloud.name = 'particle-burst:vapor-cloud';

    const iceCount = 220;
    this.iceDirections = new Float32Array(iceCount * 3);
    const icePositions = new Float32Array(iceCount * 3);
    for (let index = 0; index < iceCount; index++) {
      const theta = random() * TAU;
      const phi = Math.acos(2 * random() - 1);
      const speed = 0.8 + random() * 2.1;
      this.iceDirections[index * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      this.iceDirections[index * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      this.iceDirections[index * 3 + 2] = Math.cos(phi) * speed;
    }
    const iceGeometry = new THREE.BufferGeometry();
    iceGeometry.setAttribute('position', new THREE.BufferAttribute(icePositions, 3));
    this.iceCrystals = new THREE.Points(
      iceGeometry,
      new THREE.PointsMaterial({
        color: 0xf0fbff,
        size: 0.2,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    this.iceCrystals.name = 'particle-burst:ice-crystals';
    this.waterGroup.add(this.waterDroplet, this.vaporCloud, this.iceCrystals);

    // --- CME -> Aurora ---
    this.earth = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x2f85b8 }),
    );
    this.earth.name = 'particle-burst:earth';
    this.earth.position.x = 2.4;

    this.magnetosphere.name = 'particle-burst:magnetosphere';
    this.magnetosphere.position.copy(this.earth.position);
    for (const side of [-1, 1]) {
      for (const radius of [1.85, 2.45]) {
        const points = Array.from({ length: 48 }, (_, index) => {
          const angle = -Math.PI / 2 + (index / 47) * Math.PI;
          return new THREE.Vector3(
            side * Math.cos(angle) * radius * (side < 0 ? 0.82 : 1.15),
            Math.sin(angle) * radius,
            0,
          );
        });
        const fieldLine = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(points),
          new THREE.LineBasicMaterial({
            color: 0x5c9eff,
            transparent: true,
            opacity: 0.36,
            depthWrite: false,
          }),
        );
        this.magnetosphere.add(fieldLine);
      }
    }

    const auroraMaterialNorth = new THREE.MeshBasicMaterial({
      color: 0x4dffb5,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.auroraNorth = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.72, 48), auroraMaterialNorth);
    this.auroraNorth.name = 'particle-burst:aurora-north';
    this.auroraNorth.rotation.x = Math.PI / 2;
    this.auroraNorth.position.set(2.4, 1.12, 0);

    const auroraMaterialSouth = new THREE.MeshBasicMaterial({
      color: 0x9b6bff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.auroraSouth = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.72, 48), auroraMaterialSouth);
    this.auroraSouth.name = 'particle-burst:aurora-south';
    this.auroraSouth.rotation.x = Math.PI / 2;
    this.auroraSouth.position.set(2.4, -1.12, 0);

    const cmeCount = 300;
    this.cmeBasePositions = new Float32Array(cmeCount * 3);
    const cmePositions = new Float32Array(cmeCount * 3);
    for (let index = 0; index < cmeCount; index++) {
      this.cmeBasePositions[index * 3] = -6.8 + (random() - 0.5) * 1.8;
      this.cmeBasePositions[index * 3 + 1] = (random() - 0.5) * 2.6;
      this.cmeBasePositions[index * 3 + 2] = (random() - 0.5) * 1.6;
    }
    const cmeGeometry = new THREE.BufferGeometry();
    cmeGeometry.setAttribute('position', new THREE.BufferAttribute(cmePositions, 3));
    this.cmeParticles = new THREE.Points(
      cmeGeometry,
      new THREE.PointsMaterial({
        color: 0xffa43b,
        size: 0.16,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.cmeParticles.name = 'particle-burst:cme-stream';
    this.cmeGroup.add(
      this.earth,
      this.magnetosphere,
      this.auroraNorth,
      this.auroraSouth,
      this.cmeParticles,
    );

    // --- Pulsar ---
    this.pulsarAxis.name = 'particle-burst:pulsar-axis';
    this.pulsarBeamPivot.name = 'particle-burst:pulsar-beams';
    this.pulsarBeamPivot.rotation.z = 0.48;

    this.pulsarStar = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 28, 20),
      new THREE.MeshBasicMaterial({ color: 0xd9f4ff }),
    );
    this.pulsarStar.name = 'particle-burst:pulsar-star';

    const beamGeometry = new THREE.ConeGeometry(0.95, 6.2, 28, 1, true);
    const beamMaterialNorth = new THREE.MeshBasicMaterial({
      color: 0x6ce2ff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.beamNorth = new THREE.Mesh(beamGeometry, beamMaterialNorth);
    this.beamNorth.name = 'particle-burst:beam-north';
    this.beamNorth.position.y = 3.55;
    this.beamNorth.rotation.x = Math.PI;

    const beamMaterialSouth = new THREE.MeshBasicMaterial({
      color: 0x6ce2ff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.beamSouth = new THREE.Mesh(beamGeometry.clone(), beamMaterialSouth);
    this.beamSouth.name = 'particle-burst:beam-south';
    this.beamSouth.position.y = -3.55;

    const pulsarCount = 240;
    const pulsarPositions = new Float32Array(pulsarCount * 3);
    for (let index = 0; index < pulsarCount; index++) {
      const sign = index % 2 === 0 ? 1 : -1;
      const dist = 0.7 + random() * 5.8;
      const spread = (dist / 6.2) * 0.75;
      const angle = random() * TAU;
      pulsarPositions[index * 3] = Math.cos(angle) * spread * random();
      pulsarPositions[index * 3 + 1] = sign * dist;
      pulsarPositions[index * 3 + 2] = Math.sin(angle) * spread * random();
    }
    const pulsarGeo = new THREE.BufferGeometry();
    pulsarGeo.setAttribute('position', new THREE.BufferAttribute(pulsarPositions, 3));
    this.pulsarParticles = new THREE.Points(
      pulsarGeo,
      new THREE.PointsMaterial({
        color: 0xb6f3ff,
        size: 0.14,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.pulsarParticles.name = 'particle-burst:pulsar-particles';

    this.accretionDisk = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 2.1, 64),
      new THREE.MeshBasicMaterial({
        color: 0xf29d49,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    this.accretionDisk.name = 'particle-burst:accretion-disk';
    this.accretionDisk.rotation.x = -Math.PI / 2;
    this.accretionDisk.visible = false;

    this.pulsarBeamPivot.add(this.beamNorth, this.beamSouth, this.pulsarParticles);
    this.pulsarAxis.add(this.pulsarStar, this.pulsarBeamPivot, this.accretionDisk);
    this.pulsarGroup.add(this.pulsarAxis);

    this.root.add(this.waterGroup, this.cmeGroup, this.pulsarGroup);
  }

  build(params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Particle burst preset is already built');
    }
    this.built = true;
    this.variant = this.resolveVariant(params);
    this.waterGroup.visible = this.variant === 'water-vacuum';
    this.cmeGroup.visible = this.variant === 'cme-aurora';
    this.pulsarGroup.visible = this.variant === 'pulsar';
    if (
      this.variant === 'pulsar' &&
      stringParam(params, ['source'], 'neutron-star') === 'black-hole'
    ) {
      this.applyBlackHoleJets();
    }

    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 1.2, 13.5);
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
      3.0,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    const pulsarBaseRotation = this.pulsarAxis.rotation.y;
    this.stopTensionLoop = this.context.timeline.loop(2.0, (progress) => {
      if (this.variant === 'water-vacuum') {
        const wobble = Math.sin(progress * TAU) * 0.06;
        this.waterDroplet.scale.set(
          SETUP_DROPLET_SCALE * (1 + wobble),
          SETUP_DROPLET_SCALE * (1 - wobble),
          SETUP_DROPLET_SCALE,
        );
      } else if (this.variant === 'cme-aurora') {
        this.updateCmeStream(0.42 + Math.sin(progress * TAU) * 0.04);
      } else {
        this.pulsarAxis.rotation.y = pulsarBaseRotation + progress * TAU;
      }
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    this.outcomePulsarRotation = this.pulsarAxis.rotation.y;
    await this.context.timeline.tween(
      3.2,
      (progress) => this.setOutcomeState(progress),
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

  private resolveVariant(params: ScenarioParams): ParticleBurstVariant {
    const variant = stringParam(params, ['variant', 'type', 'mode'], 'water-vacuum');
    if (
      variant === 'water-vacuum' ||
      variant === 'water' ||
      variant === 'vacuum' ||
      variant === 'water-in-vacuum'
    ) {
      return 'water-vacuum';
    }
    if (
      variant === 'cme-aurora' ||
      variant === 'cme' ||
      variant === 'aurora' ||
      variant === 'solar-storm'
    ) {
      return 'cme-aurora';
    }
    if (
      variant === 'pulsar' ||
      variant === 'neutron-star' ||
      variant === 'lighthouse' ||
      variant === 'pulsar-beams'
    ) {
      return 'pulsar';
    }
    throw new RangeError(`Unsupported particle burst variant "${variant}"`);
  }

  /** Kerr black hole: dark horizon, accretion disk and jets aligned with the spin axis. */
  private applyBlackHoleJets(): void {
    this.pulsarStar.material.color.setHex(0x05070e);
    this.accretionDisk.visible = true;
    this.pulsarBeamPivot.rotation.z = 0;
    // Tilt the spin axis towards the camera so the disk reads as an ellipse, not a line.
    this.pulsarAxis.rotation.x = 0.35;
  }

  private setSetupState(progress: number): void {
    if (this.variant === 'water-vacuum') {
      this.waterDroplet.visible = true;
      this.waterDroplet.scale.setScalar(0.85 + progress * (SETUP_DROPLET_SCALE - 0.85));
      this.waterDroplet.material.opacity = 0.92;
      this.updateWaterBurst(0);
      this.vaporCloud.material.opacity = 0;
      this.iceCrystals.material.opacity = 0;
      return;
    }

    if (this.variant === 'cme-aurora') {
      this.updateCmeStream(progress * 0.42);
      this.auroraNorth.material.opacity = 0;
      this.auroraSouth.material.opacity = 0;
      return;
    }

    this.pulsarAxis.rotation.y = progress * TAU * 1.2;
    this.beamNorth.material.opacity = 0.14 + progress * 0.24;
    this.beamSouth.material.opacity = 0.14 + progress * 0.24;
    this.pulsarParticles.material.opacity = 0.25 + progress * 0.35;
  }

  private setOutcomeState(progress: number): void {
    if (this.variant === 'water-vacuum') {
      this.waterDroplet.scale.setScalar(
        Math.max(0.05, SETUP_DROPLET_SCALE * (1 - progress * 0.85)),
      );
      this.waterDroplet.material.opacity = Math.max(0, 0.92 * (1 - progress * 1.2));
      this.waterDroplet.visible = progress < 0.85;
      this.updateWaterBurst(progress);
      this.vaporCloud.material.opacity = Math.sin(Math.min(1, progress * 1.15) * Math.PI) * 0.72;
      this.iceCrystals.material.opacity = Math.min(0.95, progress * 1.1);
      return;
    }

    if (this.variant === 'cme-aurora') {
      this.updateCmeStream(0.42 + progress * 0.58);
      const auroraIntensity = Math.min(0.9, Math.max(0, (progress - 0.15) * 1.1));
      this.auroraNorth.material.opacity = auroraIntensity;
      this.auroraSouth.material.opacity = auroraIntensity * 0.85;
      this.auroraNorth.scale.setScalar(0.85 + progress * 0.45);
      this.auroraSouth.scale.setScalar(0.85 + progress * 0.45);
      return;
    }

    this.pulsarAxis.rotation.y = this.outcomePulsarRotation + progress * TAU * 6;
    this.beamNorth.material.opacity = 0.38 + progress * 0.34;
    this.beamSouth.material.opacity = 0.38 + progress * 0.34;
    this.pulsarParticles.material.opacity = 0.6 + progress * 0.35;
    this.pulsarBeamPivot.scale.setScalar(1 + progress * 0.12);
  }

  private setFinalState(): void {
    this.setOutcomeState(1);
    if (this.variant === 'water-vacuum') {
      this.vaporCloud.material.opacity = 0.22;
      this.iceCrystals.material.opacity = 0.92;
    }
  }

  private updateWaterBurst(progress: number): void {
    const vaporAttr = this.vaporCloud.geometry.getAttribute('position') as THREE.BufferAttribute;
    const vaporArray = vaporAttr.array as Float32Array;
    const vaporScale = progress * 1.85;
    for (let index = 0; index < this.vaporDirections.length; index++) {
      vaporArray[index] = this.vaporDirections[index] * vaporScale;
    }
    vaporAttr.needsUpdate = true;

    const iceAttr = this.iceCrystals.geometry.getAttribute('position') as THREE.BufferAttribute;
    const iceArray = iceAttr.array as Float32Array;
    const iceScale = progress * 1.35;
    for (let index = 0; index < this.iceDirections.length; index++) {
      iceArray[index] = this.iceDirections[index] * iceScale;
    }
    iceAttr.needsUpdate = true;
  }

  private updateCmeStream(progress: number): void {
    const posAttr = this.cmeParticles.geometry.getAttribute('position') as THREE.BufferAttribute;
    const posArray = posAttr.array as Float32Array;
    const earthX = this.earth.position.x;
    const shieldRadius = 2.1;

    for (let index = 0; index < this.cmeBasePositions.length; index += 3) {
      let x = this.cmeBasePositions[index] + progress * 11.2;
      let y = this.cmeBasePositions[index + 1];
      const z = this.cmeBasePositions[index + 2];

      const dx = x - earthX;
      const dist = Math.hypot(dx, y, z);
      if (dist < shieldRadius) {
        const push = (shieldRadius - dist) * 1.45;
        const signY = y >= 0 ? 1 : -1;
        y += signY * push;
        x -= push * 0.45;
      }

      posArray[index] = x;
      posArray[index + 1] = y;
      posArray[index + 2] = z;
    }
    posAttr.needsUpdate = true;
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
      throw new Error('Particle burst preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed particle burst preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new ParticleBurstPreset(context);

export default createScenarioPreset;
