import * as THREE from 'three';
import type { BodyRef } from '../../../core/questions/question.model';
import { BodyFactory, setMaterialOpacity } from '../../bodies/body-factory';
import {
  formatTimeCompression,
  timeCompressionForDistance,
  type SpeedPreset,
} from './speed-preset.interface';

const ORBIT_RADIUS = 10;
const ORBIT_SEGMENTS = 160;
const CAMERA_DISTANCE = 24;
const LIGHT_YEAR_KM = 9_460_730_472_580.8;

const ORBIT_RADII_KM: Readonly<Record<string, number>> = {
  mercury: 57_909_050,
  venus: 108_208_000,
  earth: 149_597_870.7,
  mars: 227_939_366,
  jupiter: 778_479_000,
  saturn: 1_433_530_000,
  uranus: 2_870_972_000,
  neptune: 4_500_000_000,
  pluto: 5_906_380_000,
  moon: 384_400,
  io: 421_700,
  europa: 670_900,
  ganymede: 1_070_400,
  callisto: 1_882_700,
  titan: 1_221_870,
  iss: 6_771,
  sun: 26_000 * LIGHT_YEAR_KM,
};

export interface OrbitingBodyOptions {
  readonly orbitRadiusKm?: number;
  readonly centralBody?: Readonly<BodyRef>;
}

export class OrbitingBodyPreset implements SpeedPreset {
  readonly timeCompression: number;
  readonly timeCompressionLabel: string;

  private readonly bodyFactory = new BodyFactory();
  private readonly root = new THREE.Group();
  private readonly orbitPivot = new THREE.Group();
  private readonly ghostPivot = new THREE.Group();
  private readonly ghostMaterials = new Set<THREE.Material>();
  private readonly orbitTrail: THREE.LineLoop<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private readonly orbitRadiusKm: number;
  private scene: THREE.Scene | null = null;
  private disposed = false;

  constructor(
    reference: Readonly<BodyRef>,
    targetSpeedKmS: number,
    options: OrbitingBodyOptions = {},
  ) {
    if (
      options.orbitRadiusKm !== undefined &&
      (!Number.isFinite(options.orbitRadiusKm) || options.orbitRadiusKm <= 0)
    ) {
      throw new RangeError('orbitRadiusKm must be a positive finite number');
    }
    const body = this.bodyFactory.create({ ...reference, radiusKm: undefined });
    const ghost = this.bodyFactory.create({ ...reference, radiusKm: undefined });
    body.scale.setScalar(0.72);
    ghost.scale.setScalar(0.72);
    body.position.x = ORBIT_RADIUS;
    ghost.position.x = ORBIT_RADIUS;
    ghost.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
        const original = object.material as THREE.Material;
        const material = original.clone();
        setMaterialOpacity(material, 0.3);
        material.depthWrite = false;
        object.material = material;
        this.ghostMaterials.add(material);
      }
    });

    this.root.name = 'preset:orbiting-body';
    this.orbitPivot.name = 'orbiting-body:actual-orbit';
    this.ghostPivot.name = 'orbiting-body:ghost-orbit';
    this.orbitRadiusKm = options.orbitRadiusKm ?? this.resolveOrbitRadius(reference);
    this.orbitPivot.add(body);
    this.ghostPivot.add(ghost);
    this.ghostPivot.visible = false;
    this.orbitTrail = this.createOrbitTrail();
    this.root.add(
      this.createCentralBody(reference, options.centralBody),
      this.orbitTrail,
      this.orbitPivot,
    );
    this.root.add(this.ghostPivot);

    const circumferenceKm = Math.PI * 2 * this.orbitRadiusKm;
    this.timeCompression = timeCompressionForDistance(circumferenceKm, targetSpeedKmS);
    this.timeCompressionLabel = formatTimeCompression(this.timeCompression);
  }

  initialize(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    if (this.disposed) {
      throw new Error('Cannot initialize a disposed orbiting-body preset');
    }
    if (this.scene !== null) {
      throw new Error('Orbiting-body preset is already initialized');
    }

    this.scene = scene;
    scene.add(this.root);
    camera.position.set(0, ORBIT_RADIUS * 0.65, CAMERA_DISTANCE);
    camera.lookAt(0, 0, 0);
    camera.near = 0.1;
    camera.far = CAMERA_DISTANCE * 4;
    camera.updateProjectionMatrix();
  }

  update(deltaSeconds: number, actualSpeedKmS: number, ghostSpeedKmS: number): void {
    if (this.disposed) {
      return;
    }
    this.validateUpdate(deltaSeconds, actualSpeedKmS, ghostSpeedKmS);
    this.orbitPivot.rotation.y += this.angularSpeed(actualSpeedKmS) * deltaSeconds;
    this.ghostPivot.rotation.y += this.angularSpeed(ghostSpeedKmS) * deltaSeconds;
  }

  resetReveal(): void {
    this.ghostPivot.visible = false;
    this.ghostPivot.rotation.y = this.orbitPivot.rotation.y;
  }

  reveal(): void {
    if (this.scene === null) {
      throw new Error('Cannot reveal before orbiting-body preset is initialized');
    }
    this.ghostPivot.rotation.y = this.orbitPivot.rotation.y;
    this.ghostPivot.visible = true;
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.root.removeFromParent();
    this.root.clear();
    this.orbitTrail.geometry.dispose();
    this.orbitTrail.material.dispose();
    this.ghostMaterials.forEach((material) => material.dispose());
    this.bodyFactory.dispose();
    this.scene = null;
  }

  private resolveOrbitRadius(reference: Readonly<BodyRef>): number {
    const radius = ORBIT_RADII_KM[reference.id.toLowerCase()];
    if (radius !== undefined) {
      return radius;
    }
    const bodyRadius = reference.radiusKm;
    if (bodyRadius === undefined || !Number.isFinite(bodyRadius) || bodyRadius <= 0) {
      return 100_000;
    }
    return bodyRadius * 10;
  }

  private angularSpeed(speedKmS: number): number {
    return (speedKmS / this.orbitRadiusKm) * this.timeCompression;
  }

  private createCentralBody(
    reference: Readonly<BodyRef>,
    explicitCentral?: Readonly<BodyRef>,
  ): THREE.Group {
    const normalizedId = reference.id.toLowerCase();
    const central: BodyRef =
      explicitCentral ??
      (normalizedId === 'sun'
        ? { id: 'galaxy-core', name: 'Centrum Galaktyki', kind: 'star', color: '#f4c27a' }
        : reference.kind === 'planet' || reference.kind === 'comet'
          ? { id: 'sun', name: 'Słońce', kind: 'star', color: '#ffd27a' }
          : { id: 'earth', name: 'Ziemia', kind: 'planet', color: '#2f6fd1' });
    const body = this.bodyFactory.create({ ...central, radiusKm: undefined });
    body.name = 'orbiting-body:central-body';
    body.userData['centralBodyId'] = central.id;
    body.scale.setScalar(1.6);
    return body;
  }

  private createOrbitTrail(): THREE.LineLoop<THREE.BufferGeometry, THREE.LineBasicMaterial> {
    const points = Array.from({ length: ORBIT_SEGMENTS }, (_, index) => {
      const angle = (index / ORBIT_SEGMENTS) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(angle) * ORBIT_RADIUS, 0, Math.sin(angle) * ORBIT_RADIUS);
    });
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: 0x7d8da8,
      transparent: true,
      opacity: 0.48,
    });
    const trail = new THREE.LineLoop(geometry, material);
    trail.name = 'orbiting-body:trail';
    return trail;
  }

  private validateUpdate(
    deltaSeconds: number,
    actualSpeedKmS: number,
    ghostSpeedKmS: number,
  ): void {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
      throw new RangeError('deltaSeconds must be finite and greater than or equal to zero');
    }
    if (!Number.isFinite(actualSpeedKmS) || actualSpeedKmS < 0) {
      throw new RangeError('actualSpeedKmS must be finite and greater than or equal to zero');
    }
    if (!Number.isFinite(ghostSpeedKmS) || ghostSpeedKmS < 0) {
      throw new RangeError('ghostSpeedKmS must be finite and greater than or equal to zero');
    }
  }
}
