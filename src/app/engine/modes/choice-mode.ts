import * as THREE from 'three';
import type { ChoiceQuestion } from '../../core/questions/question.model';
import { BodyFactory } from '../bodies/body-factory';
import type { SceneManager } from '../scene-manager';
import type { RoundMode } from './round-mode.interface';

const ROTATION_RADIANS_PER_SECOND = 0.18;
const CAMERA_MARGIN = 1.35;
const CAMERA_ELEVATION_RATIO = 0.12;

export class ChoiceMode implements RoundMode {
  private readonly root = new THREE.Group();
  private bodyFactory: BodyFactory | null = null;
  private sceneManager: SceneManager | null = null;
  private disposed = false;
  private showcase: THREE.Group | null = null;
  private showcaseRadius = 0;
  private framedAspect = 0;

  constructor(private readonly question: Readonly<ChoiceQuestion>) {
    this.root.name = 'mode:choice';
  }

  initialize(sceneManager: SceneManager): void {
    if (this.disposed) {
      throw new Error('Cannot initialize a disposed ChoiceMode');
    }
    if (this.sceneManager !== null) {
      throw new Error('ChoiceMode is already initialized');
    }

    this.sceneManager = sceneManager;
    if (this.question.showcase !== undefined) {
      this.bodyFactory = new BodyFactory();
      this.showcase = this.bodyFactory.create({
        ...this.question.showcase,
        radiusKm: undefined,
      });
      this.root.add(this.showcase);
      sceneManager.scene.add(this.root);
      this.frameShowcase(sceneManager.camera);
      return;
    }

    sceneManager.camera.position.set(0, 0, 1_000);
    sceneManager.camera.lookAt(0, 0, 0);
    sceneManager.camera.near = 1;
    sceneManager.camera.far = 20_000_000;
    sceneManager.camera.updateProjectionMatrix();
  }

  update(deltaSeconds: number): void {
    if (this.disposed || this.sceneManager === null || this.showcase === null) {
      return;
    }
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
      throw new RangeError('deltaSeconds must be finite and greater than or equal to zero');
    }

    this.showcase.rotation.y += deltaSeconds * ROTATION_RADIANS_PER_SECOND;
    if (this.sceneManager.camera.aspect !== this.framedAspect) {
      this.frameShowcase(this.sceneManager.camera);
    }
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.root.removeFromParent();
    this.root.clear();
    this.bodyFactory?.dispose();
    this.bodyFactory = null;
    this.showcase = null;
    this.showcaseRadius = 0;
    this.framedAspect = 0;
    this.sceneManager = null;
  }

  private frameShowcase(camera: THREE.PerspectiveCamera): void {
    this.showcaseRadius =
      this.showcaseRadius ||
      Math.max(
        new THREE.Box3().setFromObject(this.root).getBoundingSphere(new THREE.Sphere()).radius,
        1,
      );
    const verticalHalfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * camera.aspect);
    const limitingHalfFov = Math.min(verticalHalfFov, horizontalHalfFov);
    const distance = (this.showcaseRadius / Math.sin(limitingHalfFov)) * CAMERA_MARGIN;

    camera.position.set(0, this.showcaseRadius * CAMERA_ELEVATION_RATIO, distance);
    camera.lookAt(0, 0, 0);
    camera.near = Math.max(distance - this.showcaseRadius * 2, 0.01);
    camera.far = distance + this.showcaseRadius * 3;
    camera.updateProjectionMatrix();
    this.framedAspect = camera.aspect;
  }
}
