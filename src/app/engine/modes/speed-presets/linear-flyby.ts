import * as THREE from 'three';
import type { BodyRef } from '../../../core/questions/question.model';
import { BodyFactory } from '../../bodies/body-factory';
import {
  formatTimeCompression,
  SPEED_PRESET_ANIMATION_SECONDS,
  timeCompressionForDistance,
  type SpeedPreset,
} from './speed-preset.interface';

const TRACK_HALF_LENGTH = 10;
const TRACK_LENGTH = TRACK_HALF_LENGTH * 2;
const CAMERA_DISTANCE = 22;
const EARTH_MOON_DISTANCE_KM = 384_400;
const AIRPLANE_SPEED_KM_S = 0.25;

export class LinearFlybyPreset implements SpeedPreset {
  readonly timeCompression: number;
  readonly timeCompressionLabel: string;

  private readonly bodyFactory = new BodyFactory();
  private readonly root = new THREE.Group();
  private readonly subject = new THREE.Group();
  private readonly ghost = new THREE.Group();
  private readonly comparison = new THREE.Group();
  private readonly ghostMaterials = new Set<THREE.Material>();
  private readonly subjectTrack: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  private readonly comparisonTrack: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial>;
  private readonly comparisonBody: THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial>;
  private readonly sceneDistanceKm: number;
  private scene: THREE.Scene | null = null;
  private actualDistanceKm = 0;
  private ghostDistanceKm = 0;
  private comparisonDistanceKm = 0;
  private disposed = false;

  constructor(reference: Readonly<BodyRef>, targetSpeedKmS: number) {
    const isLight = this.isLight(reference);
    this.sceneDistanceKm = isLight
      ? EARTH_MOON_DISTANCE_KM
      : targetSpeedKmS * SPEED_PRESET_ANIMATION_SECONDS;
    this.timeCompression = timeCompressionForDistance(this.sceneDistanceKm, targetSpeedKmS);
    this.timeCompressionLabel = formatTimeCompression(this.timeCompression);

    const visual = this.bodyFactory.create(
      { ...reference, radiusKm: undefined },
      { sunDirection: new THREE.Vector3(1, 0, 0) },
    );
    const ghostVisual = this.bodyFactory.create(
      { ...reference, radiusKm: undefined },
      { sunDirection: new THREE.Vector3(1, 0, 0) },
    );
    visual.scale.setScalar(0.72);
    ghostVisual.scale.setScalar(0.72);
    this.subject.name = 'linear-flyby:actual';
    this.ghost.name = 'linear-flyby:ghost';
    this.subject.add(visual);
    this.ghost.add(ghostVisual);
    this.ghost.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
        const original = object.material as THREE.Material;
        const material = original.clone();
        material.transparent = true;
        material.opacity = 0.3;
        material.depthWrite = false;
        object.material = material;
        this.ghostMaterials.add(material);
      }
    });
    this.ghost.visible = false;

    this.root.name = 'preset:linear-flyby';
    this.comparison.name = 'linear-flyby:comparison';
    this.comparisonBody = this.createComparisonBody();
    this.subjectTrack = this.createTrack(0, 'subject');
    this.comparisonTrack = this.createTrack(-3, 'comparison');
    this.comparison.add(this.comparisonBody);
    this.root.add(
      this.subjectTrack,
      this.comparisonTrack,
      this.subject,
      this.ghost,
      this.comparison,
    );
    if (isLight) {
      this.root.add(
        this.createEndpointBody('earth', -TRACK_HALF_LENGTH),
        this.createEndpointBody('moon', TRACK_HALF_LENGTH),
      );
    }
    this.placeVisuals();
  }

  initialize(scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    if (this.disposed) {
      throw new Error('Cannot initialize a disposed linear-flyby preset');
    }
    if (this.scene !== null) {
      throw new Error('Linear-flyby preset is already initialized');
    }

    this.scene = scene;
    scene.add(this.root);
    camera.position.set(0, 5, CAMERA_DISTANCE);
    camera.lookAt(0, -1, 0);
    camera.near = 0.1;
    camera.far = CAMERA_DISTANCE * 4;
    camera.updateProjectionMatrix();
  }

  update(deltaSeconds: number, actualSpeedKmS: number, ghostSpeedKmS: number): void {
    if (this.disposed) {
      return;
    }
    this.validateUpdate(deltaSeconds, actualSpeedKmS, ghostSpeedKmS);
    this.actualDistanceKm += actualSpeedKmS * deltaSeconds * this.timeCompression;
    this.ghostDistanceKm += ghostSpeedKmS * deltaSeconds * this.timeCompression;
    this.comparisonDistanceKm += AIRPLANE_SPEED_KM_S * deltaSeconds * this.timeCompression;
    this.placeVisuals();
  }

  resetReveal(): void {
    this.ghost.visible = false;
    this.ghostDistanceKm = this.actualDistanceKm;
    this.placeVisuals();
  }

  reveal(): void {
    if (this.scene === null) {
      throw new Error('Cannot reveal before linear-flyby preset is initialized');
    }
    this.ghostDistanceKm = this.actualDistanceKm;
    this.ghost.visible = true;
    this.placeVisuals();
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.root.removeFromParent();
    this.root.clear();
    this.subjectTrack.geometry.dispose();
    this.subjectTrack.material.dispose();
    this.comparisonTrack.geometry.dispose();
    this.comparisonTrack.material.dispose();
    this.comparisonBody.geometry.dispose();
    this.comparisonBody.material.dispose();
    this.ghostMaterials.forEach((material) => material.dispose());
    this.bodyFactory.dispose();
    this.scene = null;
  }

  private placeVisuals(): void {
    this.subject.position.x = this.worldPosition(this.actualDistanceKm);
    this.ghost.position.x = this.worldPosition(this.ghostDistanceKm);
    this.comparison.position.set(this.worldPosition(this.comparisonDistanceKm), -3, 0);
  }

  private worldPosition(distanceKm: number): number {
    if (this.sceneDistanceKm <= 0) {
      return -TRACK_HALF_LENGTH;
    }
    const progress = (distanceKm % this.sceneDistanceKm) / this.sceneDistanceKm;
    return -TRACK_HALF_LENGTH + progress * TRACK_LENGTH;
  }

  private createTrack(
    y: number,
    name: string,
  ): THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial> {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-TRACK_HALF_LENGTH, y, 0),
      new THREE.Vector3(TRACK_HALF_LENGTH, y, 0),
    ]);
    const material = new THREE.LineDashedMaterial({
      color: name === 'subject' ? 0x8aa7c7 : 0x7d8290,
      dashSize: 0.45,
      gapSize: 0.3,
      transparent: true,
      opacity: 0.65,
    });
    const track = new THREE.Line(geometry, material);
    track.name = `linear-flyby:${name}-track`;
    track.computeLineDistances();
    return track;
  }

  private createComparisonBody(): THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial> {
    const geometry = new THREE.ConeGeometry(0.22, 0.9, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0xffc857 });
    const airplane = new THREE.Mesh(geometry, material);
    airplane.name = 'linear-flyby:airplane';
    airplane.rotation.z = -Math.PI / 2;
    return airplane;
  }

  private createEndpointBody(kind: 'earth' | 'moon', x: number): THREE.Group {
    const body = this.bodyFactory.create(
      kind === 'earth'
        ? { id: 'earth', name: 'Ziemia', kind: 'planet', color: '#238b83' }
        : { id: 'moon', name: 'Księżyc', kind: 'moon', color: '#b9bcc2' },
    );
    body.name = `linear-flyby:endpoint:${kind}`;
    body.scale.setScalar(kind === 'earth' ? 0.9 : 0.35);
    body.position.x = x;
    return body;
  }

  private isLight(reference: Readonly<BodyRef>): boolean {
    return (
      /^(light|photon|światło|swiatlo)$/i.test(reference.id) ||
      /światł|swiat|light|photon/i.test(reference.name)
    );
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
