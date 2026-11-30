import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom, stringParam } from './preset-utils';

type MergerVariant = 'bh-bh' | 'ns-ns';

class BinaryMergerPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly binary = new THREE.Group();
  private readonly waves = new THREE.Group();
  private readonly remnant = new THREE.Group();
  private readonly flash: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly spacetimeGrid: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private readonly gridPositions: Float32Array;
  private readonly particles: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private variant: MergerVariant = 'bh-bh';
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:binary-merger';
    this.binary.name = 'binary-merger:binary';
    this.waves.name = 'binary-merger:gravitational-waves';
    this.remnant.name = 'binary-merger:remnant';
    this.flash = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 28, 20),
      new THREE.MeshBasicMaterial({
        color: 0xd7f5ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.flash.name = 'binary-merger:kilonova-flash';

    const gridVertices: number[] = [];
    const gridExtent = 6;
    const gridLineCount = 13;
    const gridSteps = 32;
    for (let lineIndex = 0; lineIndex < gridLineCount; lineIndex++) {
      const fixed = -gridExtent + (lineIndex / (gridLineCount - 1)) * gridExtent * 2;
      for (let step = 0; step < gridSteps; step++) {
        const from = -gridExtent + (step / gridSteps) * gridExtent * 2;
        const to = -gridExtent + ((step + 1) / gridSteps) * gridExtent * 2;
        gridVertices.push(fixed, from, -1.25, fixed, to, -1.25);
        gridVertices.push(from, fixed, -1.25, to, fixed, -1.25);
      }
    }
    this.gridPositions = new Float32Array(gridVertices);
    const gridGeometry = new THREE.BufferGeometry();
    gridGeometry.setAttribute('position', new THREE.BufferAttribute(this.gridPositions, 3));
    this.spacetimeGrid = new THREE.LineSegments(
      gridGeometry,
      new THREE.LineBasicMaterial({
        color: 0x354f8a,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      }),
    );
    this.spacetimeGrid.name = 'binary-merger:spacetime-grid';

    for (let ringIndex = 0; ringIndex < 5; ringIndex++) {
      const points = Array.from({ length: 128 }, (_, index) => {
        const angle = (index / 128) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
      });
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: 0x6e91ff,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      const ring = new THREE.LineLoop(geometry, material);
      ring.name = `binary-merger:wave:${ringIndex}`;
      ring.scale.setScalar(1.4 + ringIndex * 1.15);
      this.waves.add(ring);
    }

    const random = seededRandom(0xb16a);
    const positions = new Float32Array(480 * 3);
    for (let index = 0; index < 480; index++) {
      const radius = 0.2 + random() * 1.8;
      const angle = random() * Math.PI * 2;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = Math.sin(angle) * radius;
      positions[index * 3 + 2] = (random() - 0.5) * 1.1;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0x9fe8ff,
        size: 0.12,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.particles.name = 'binary-merger:kilonova-particles';
    this.root.add(this.spacetimeGrid, this.binary, this.waves, this.remnant, this.particles);
  }

  build(params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Binary merger preset is already built');
    }
    this.built = true;
    this.variant = this.resolveVariant(params);
    this.createBinary();
    this.createRemnant();
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 1.5, 16);
    this.context.camera.lookAt(0, 0, 0);
    this.context.camera.near = 0.1;
    this.context.camera.far = 80;
    this.context.camera.updateProjectionMatrix();
    this.setSetupState(0);
  }

  async playSetup(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      3.8,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.stopTensionLoop = this.context.timeline.loop(2.2, (progress) => {
      const pulse = 0.5 - Math.cos(progress * Math.PI * 2) * 0.5;
      this.waves.scale.setScalar(1 + pulse * 0.035);
      this.binary.scale.setScalar(1 - pulse * 0.025);
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();

    await this.context.timeline.tween(
      this.variant === 'bh-bh' ? 1.5 : 0.9,
      (progress) => {
        const merge = easeInOutCubic(progress);
        this.binary.position.x = 0;
        this.binary.rotation.z += 0.025;
        const bodies = this.binary.children;
        bodies.forEach((body, index) => {
          body.position.x = (index === 0 ? -1 : 1) * (0.75 * (1 - merge));
        });
        this.binary.scale.setScalar(1 - merge * 0.25);
        this.waves.scale.setScalar(1 + merge * 0.65);
        this.setWaveOpacity(0.34 + merge * 0.5);
        this.deformGrid(0.24 + merge * 0.76);
      },
      easeOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.binary.visible = false;
    this.remnant.visible = true;
    this.particles.visible = this.variant === 'ns-ns';
    await this.context.timeline.tween(
      2.4,
      (progress) => {
        this.remnant.scale.setScalar(0.55 + progress * 0.45);
        this.remnant.rotation.y = progress * Math.PI * 1.5;
        this.particles.scale.setScalar(0.3 + progress * 2.9);
        this.particles.material.opacity = progress * 0.92;
        this.flash.visible = this.variant === 'ns-ns';
        this.flash.scale.setScalar(0.7 + progress * 1.9);
        this.flash.material.opacity = Math.sin(progress * Math.PI) * 0.8;
        this.waves.scale.setScalar(1.65 + progress * 2.2);
        this.setWaveOpacity((1 - progress) * 0.84);
        this.deformGrid((1 - progress) * 0.7);
      },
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
    this.binary.clear();
    this.remnant.clear();
  }

  private resolveVariant(params: ScenarioParams): MergerVariant {
    const variant = stringParam(params, ['variant', 'system', 'type'], 'bh-bh');
    if (variant === 'bh-bh' || variant === 'black-hole' || variant === 'black-holes') {
      return 'bh-bh';
    }
    if (variant === 'ns-ns' || variant === 'neutron-star' || variant === 'neutron-stars') {
      return 'ns-ns';
    }
    throw new RangeError(`Unsupported binary merger variant "${variant}"`);
  }

  private createBinary(): void {
    for (const side of [-1, 1]) {
      const compactObject = new THREE.Group();
      compactObject.name = `binary-merger:${this.variant}:object:${side}`;
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 32, 24),
        new THREE.MeshBasicMaterial({
          color: this.variant === 'bh-bh' ? 0x01030a : 0xb8e8ff,
        }),
      );
      compactObject.add(sphere);
      if (this.variant === 'bh-bh') {
        const disk = new THREE.Mesh(
          new THREE.RingGeometry(0.85, 1.18, 64),
          new THREE.MeshBasicMaterial({
            color: 0xf29d49,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9,
          }),
        );
        disk.rotation.x = -Math.PI / 2.6;
        compactObject.add(disk);
      }
      compactObject.position.x = side * 3.6;
      this.binary.add(compactObject);
    }
  }

  private createRemnant(): void {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 36, 24),
      new THREE.MeshBasicMaterial({
        color: this.variant === 'bh-bh' ? 0x01030a : 0xf2fbff,
      }),
    );
    core.name = 'binary-merger:remnant-core';
    const disk = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.72, 72),
      new THREE.MeshBasicMaterial({
        color: this.variant === 'bh-bh' ? 0xffa13c : 0x8edcff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      }),
    );
    disk.name = 'binary-merger:remnant-disk';
    disk.rotation.x = -Math.PI / 2.8;
    this.remnant.add(disk, core, this.flash);
    this.remnant.visible = false;
  }

  private setSetupState(progress: number): void {
    const separation = 3.6 - progress * 2.85;
    this.binary.children.forEach((body, index) => {
      body.position.x = (index === 0 ? -1 : 1) * separation;
    });
    this.binary.rotation.z = progress * Math.PI * 4.5;
    this.waves.scale.setScalar(0.72 + progress * 0.28);
    this.setWaveOpacity(0.12 + progress * 0.22);
    this.deformGrid(progress * 0.2);
    this.remnant.visible = false;
    this.particles.visible = false;
    this.flash.visible = false;
  }

  private setFinalState(): void {
    this.binary.visible = false;
    this.remnant.visible = true;
    this.remnant.scale.setScalar(1);
    this.remnant.rotation.y = Math.PI * 0.5;
    this.particles.visible = this.variant === 'ns-ns';
    this.particles.scale.setScalar(3.2);
    this.particles.material.opacity = 0.92;
    this.flash.visible = false;
    this.waves.scale.setScalar(3.85);
    this.setWaveOpacity(0.08);
    this.deformGrid(0.08);
  }

  private deformGrid(intensity: number): void {
    for (let index = 0; index < this.gridPositions.length; index += 3) {
      const x = this.gridPositions[index];
      const y = this.gridPositions[index + 1];
      const radius = Math.sqrt(x * x + y * y);
      this.gridPositions[index + 2] =
        -1.25 + Math.sin(radius * 3.1 - intensity * 5) * intensity * Math.exp(-radius * 0.18);
    }
    this.spacetimeGrid.geometry.getAttribute('position').needsUpdate = true;
  }

  private setWaveOpacity(opacity: number): void {
    this.waves.traverse((object) => {
      if (object instanceof THREE.Line) {
        object.material.opacity = opacity;
      }
    });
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
      throw new Error('Binary merger preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed binary merger preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new BinaryMergerPreset(context);

export default createScenarioPreset;
