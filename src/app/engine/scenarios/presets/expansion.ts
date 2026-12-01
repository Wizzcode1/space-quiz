import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, seededRandom } from './preset-utils';

interface GalaxyNode {
  readonly basePosition: THREE.Vector3;
  readonly distance: number;
}

class ExpansionPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly grid: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private readonly galaxies: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly observer: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly nodes: GalaxyNode[] = [];
  private readonly baseGridPositions: Float32Array;
  private readonly galaxyPositions: Float32Array;
  private readonly galaxyColors: Float32Array;
  private readonly nearColor = new THREE.Color(0x9ed2ff);
  private readonly farColor = new THREE.Color(0xff4238);
  private readonly workingColor = new THREE.Color();
  private maxDistance = 1;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:expansion';

    const random = seededRandom(0xe4a5);
    const gridCoords = [-2.4, -1.2, 0, 1.2, 2.4];
    const gridVertices: number[] = [];

    for (const a of gridCoords) {
      for (const b of gridCoords) {
        gridVertices.push(-2.4, a, b, 2.4, a, b);
        gridVertices.push(a, -2.4, b, a, 2.4, b);
        gridVertices.push(a, b, -2.4, a, b, 2.4);
      }
    }
    this.baseGridPositions = new Float32Array(gridVertices);
    const gridGeometry = new THREE.BufferGeometry();
    gridGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(this.baseGridPositions), 3),
    );
    this.grid = new THREE.LineSegments(
      gridGeometry,
      new THREE.LineBasicMaterial({
        color: 0x3b5998,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
    );
    this.grid.name = 'expansion:grid';

    for (const x of gridCoords) {
      for (const y of gridCoords) {
        for (const z of gridCoords) {
          if (x === 0 && y === 0 && z === 0) {
            continue;
          }
          const position = new THREE.Vector3(
            x + (random() - 0.5) * 0.28,
            y + (random() - 0.5) * 0.28,
            z + (random() - 0.5) * 0.28,
          );
          const distance = position.length();
          this.maxDistance = Math.max(this.maxDistance, distance);
          this.nodes.push({ basePosition: position, distance });
        }
      }
    }

    this.galaxyPositions = new Float32Array(this.nodes.length * 3);
    this.galaxyColors = new Float32Array(this.nodes.length * 3);
    const galaxyGeometry = new THREE.BufferGeometry();
    galaxyGeometry.setAttribute('position', new THREE.BufferAttribute(this.galaxyPositions, 3));
    galaxyGeometry.setAttribute('color', new THREE.BufferAttribute(this.galaxyColors, 3));
    this.galaxies = new THREE.Points(
      galaxyGeometry,
      new THREE.PointsMaterial({
        size: 0.32,
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.galaxies.name = 'expansion:galaxies';

    this.observer = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
    );
    this.observer.name = 'expansion:observer';

    this.root.add(this.grid, this.galaxies, this.observer);
  }

  build(_params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Expansion preset is already built');
    }
    this.built = true;
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 3.2, 13.5);
    this.context.camera.lookAt(0, 0, 0);
    this.context.camera.near = 0.1;
    this.context.camera.far = 80;
    this.context.camera.updateProjectionMatrix();
    this.applyExpansion(1, 0);
  }

  async playSetup(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      3.2,
      (progress) => {
        this.applyExpansion(1 + progress * 0.16, progress * 0.14);
        this.root.rotation.y = progress * 0.35;
      },
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    const baseRotation = this.root.rotation.y;
    this.stopTensionLoop = this.context.timeline.loop(2.6, (progress) => {
      const pulse = Math.sin(progress * Math.PI * 2);
      this.applyExpansion(1.16 + pulse * 0.03, 0.14 + Math.max(0, pulse) * 0.04);
      this.root.rotation.y = baseRotation + pulse * 0.08;
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    const startRotation = this.root.rotation.y;
    await this.context.timeline.tween(
      3.4,
      (progress) => {
        this.applyExpansion(1.16 + progress * 1.44, 0.14 + progress * 0.86);
        this.root.rotation.y = startRotation + progress * 0.55;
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

  private applyExpansion(scaleFactor: number, redshiftAmount: number): void {
    const gridPositionAttr = this.grid.geometry.getAttribute('position') as THREE.BufferAttribute;
    const gridArray = gridPositionAttr.array as Float32Array;
    for (let index = 0; index < this.baseGridPositions.length; index++) {
      gridArray[index] = this.baseGridPositions[index] * scaleFactor;
    }
    gridPositionAttr.needsUpdate = true;
    this.grid.material.opacity = Math.max(0.14, 0.34 - redshiftAmount * 0.14);

    for (let index = 0; index < this.nodes.length; index++) {
      const node = this.nodes[index];
      const offset = index * 3;
      this.galaxyPositions[offset] = node.basePosition.x * scaleFactor;
      this.galaxyPositions[offset + 1] = node.basePosition.y * scaleFactor;
      this.galaxyPositions[offset + 2] = node.basePosition.z * scaleFactor;

      // Hubble redshift scales with distance from the observer
      const normalizedDistance = Math.min(1, node.distance / this.maxDistance);
      const shift = Math.min(1, normalizedDistance * redshiftAmount);
      this.workingColor.copy(this.nearColor).lerp(this.farColor, shift);
      this.galaxyColors[offset] = this.workingColor.r;
      this.galaxyColors[offset + 1] = this.workingColor.g;
      this.galaxyColors[offset + 2] = this.workingColor.b;
    }

    this.galaxies.geometry.getAttribute('position').needsUpdate = true;
    this.galaxies.geometry.getAttribute('color').needsUpdate = true;
    this.root.userData['expansionScale'] = scaleFactor;
    this.root.userData['redshiftAmount'] = redshiftAmount;
  }

  private setFinalState(): void {
    this.applyExpansion(2.6, 1);
    this.root.rotation.y = 0.9;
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
      throw new Error('Expansion preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed expansion preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new ExpansionPreset(context);

export default createScenarioPreset;
