import * as THREE from 'three';
import type { BodyRef } from '../../../core/questions/question.model';
import { BodyFactory } from '../../bodies/body-factory';
import type { SpeedPreset } from './speed-preset.interface';

const SECONDS_PER_HOUR = 3_600;
const CAMERA_MARGIN = 3.8;
const MARKER_RADIUS_RATIO = 0.045;
const MARKER_SURFACE_OFFSET = 1.025;
const LATITUDES_DEGREES = [0, 52] as const;

export const ROTATING_BODY_TIME_COMPRESSION = SECONDS_PER_HOUR;
export const ROTATING_BODY_TIME_LABEL = '1 s = 1 h';

export interface RotatingBodyOptions {
  readonly latitudeDeg?: number;
}

export class RotatingBodyPreset implements SpeedPreset {
  readonly timeCompression = ROTATING_BODY_TIME_COMPRESSION;
  readonly timeCompressionLabel = ROTATING_BODY_TIME_LABEL;

  private readonly bodyFactory = new BodyFactory();
  private readonly root = new THREE.Group();
  private readonly bodyPivot = new THREE.Group();
  private readonly ghostPivot = new THREE.Group();
  private readonly body: THREE.Group;
  private readonly markerGeometry = new THREE.SphereGeometry(1, 20, 20);
  private readonly markerMaterial = new THREE.MeshBasicMaterial({
    color: 0xffc857,
    depthTest: false,
  });
  private readonly ghostMarkerMaterial = new THREE.MeshBasicMaterial({
    color: 0xf4f6fb,
    transparent: true,
    opacity: 0.38,
    depthTest: false,
    depthWrite: false,
  });
  private readonly effectiveRadiusKm: number;
  private readonly markerLatitudes: readonly number[];
  private scene: THREE.Scene | null = null;
  private disposed = false;

  constructor(
    private readonly reference: Readonly<BodyRef>,
    options: RotatingBodyOptions = {},
  ) {
    const radiusKm = reference.radiusKm;
    if (radiusKm === undefined || !Number.isFinite(radiusKm) || radiusKm <= 0) {
      throw new RangeError('Rotating body requires a positive finite radiusKm');
    }

    const latitudeDeg = options.latitudeDeg;
    if (
      latitudeDeg !== undefined &&
      (!Number.isFinite(latitudeDeg) || latitudeDeg <= -90 || latitudeDeg >= 90)
    ) {
      throw new RangeError('latitudeDeg must be finite and strictly between -90 and 90');
    }

    this.effectiveRadiusKm =
      latitudeDeg === undefined
        ? radiusKm
        : radiusKm * Math.cos(THREE.MathUtils.degToRad(latitudeDeg));
    this.markerLatitudes =
      latitudeDeg === undefined
        ? LATITUDES_DEGREES
        : [...new Set([...LATITUDES_DEGREES, latitudeDeg])];

    this.root.name = 'preset:rotating-body';
    this.bodyPivot.name = 'rotating-body:actual-rotation';
    this.ghostPivot.name = 'rotating-body:ghost-rotation';
    this.body = this.bodyFactory.create(reference);
    this.bodyPivot.add(this.body);
    this.createMarkers(this.bodyPivot, this.markerMaterial, 'actual');
    this.createMarkers(this.ghostPivot, this.ghostMarkerMaterial, 'ghost');
    this.ghostPivot.visible = false;
    this.root.add(this.bodyPivot, this.ghostPivot);
  }

  initialize(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    if (this.disposed) {
      throw new Error('Cannot initialize a disposed rotating-body preset');
    }
    if (this.scene !== null) {
      throw new Error('Rotating-body preset is already initialized');
    }

    this.scene = scene;
    scene.add(this.root);

    const radiusKm = this.reference.radiusKm!;
    camera.position.set(0, radiusKm * 0.35, radiusKm * CAMERA_MARGIN);
    camera.lookAt(0, 0, 0);
    camera.near = radiusKm * 0.05;
    camera.far = radiusKm * 20;
    camera.updateProjectionMatrix();
  }

  update(deltaSeconds: number, actualSpeedKmS: number, ghostSpeedKmS: number): void {
    if (this.disposed) {
      return;
    }
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
      throw new RangeError('deltaSeconds must be finite and greater than or equal to zero');
    }

    const deltaRadians = deltaSeconds * ROTATING_BODY_TIME_COMPRESSION;
    this.bodyPivot.rotation.y += this.angularSpeed(actualSpeedKmS) * deltaRadians;
    this.ghostPivot.rotation.y += this.angularSpeed(ghostSpeedKmS) * deltaRadians;
  }

  resetReveal(): void {
    this.ghostPivot.visible = false;
    this.ghostPivot.rotation.y = this.bodyPivot.rotation.y;
  }

  reveal(): void {
    if (this.scene === null) {
      throw new Error('Cannot reveal before rotating-body preset is initialized');
    }
    this.ghostPivot.rotation.y = this.bodyPivot.rotation.y;
    this.ghostPivot.visible = true;
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.root.removeFromParent();
    this.root.clear();
    this.markerGeometry.dispose();
    this.markerMaterial.dispose();
    this.ghostMarkerMaterial.dispose();
    this.bodyFactory.dispose();
    this.scene = null;
  }

  private createMarkers(
    parent: THREE.Group,
    material: THREE.MeshBasicMaterial,
    variant: 'actual' | 'ghost',
  ): void {
    const radiusKm = this.reference.radiusKm!;
    const markerRadiusKm = radiusKm * MARKER_RADIUS_RATIO;
    for (const latitudeDegrees of this.markerLatitudes) {
      const latitude = THREE.MathUtils.degToRad(latitudeDegrees);
      const latitudeRadius = radiusKm * Math.cos(latitude) * MARKER_SURFACE_OFFSET;
      const marker = new THREE.Mesh(this.markerGeometry, material);
      marker.name = `rotating-body:${variant}-marker:${latitudeDegrees}`;
      marker.position.set(0, radiusKm * Math.sin(latitude) * MARKER_SURFACE_OFFSET, latitudeRadius);
      marker.scale.setScalar(markerRadiusKm);
      parent.add(marker);
    }
  }

  private angularSpeed(speedKmS: number): number {
    if (!Number.isFinite(speedKmS) || speedKmS < 0) {
      throw new RangeError('speedKmS must be finite and greater than or equal to zero');
    }
    return speedKmS / this.effectiveRadiusKm;
  }
}
