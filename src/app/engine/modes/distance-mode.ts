import * as THREE from 'three';
import type { BodyRef, DistanceQuestion } from '../../core/questions/question.model';
import { distanceKmToNormalized } from '../../core/math/log-scale';
import type { RoundMode } from './round-mode.interface';
import type { SceneManager } from '../scene-manager';

const SPHERE_SEGMENTS = 48;
const CAMERA_MARGIN = 1.12;
const MARKER_THRESHOLD_PX = 1;
const MARKER_RADIUS_PX = 5;
const LABEL_HEIGHT_PX = 18;
const LABEL_OFFSET_PX = 14;
const REVEAL_DURATION_SECONDS = 1.5;
const DEFAULT_BODY_COLOR = 0x999da6;

interface BodyVisual {
  readonly reference: BodyRef;
  readonly radiusKm: number;
  readonly mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  readonly marker: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  label: THREE.Sprite | null;
  labelTexture: THREE.CanvasTexture | null;
}

function bodyRadius(body: BodyRef): number {
  const radiusKm = body.radiusKm ?? 0;
  if (!Number.isFinite(radiusKm) || radiusKm < 0) {
    throw new RangeError(`Body "${body.id}" radiusKm must be a non-negative finite number`);
  }
  return radiusKm;
}

export class DistanceMode implements RoundMode {
  private readonly first: BodyVisual;
  private readonly second: BodyVisual;
  private readonly ghostMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8dce4,
    roughness: 0.92,
    metalness: 0,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  private readonly secondGhost: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  private readonly revealLineGeometry = new THREE.BufferGeometry();
  private readonly revealLineMaterial = new THREE.LineBasicMaterial({
    color: 0xd8dce4,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  private readonly revealLinePositions = new THREE.Float32BufferAttribute(new Float32Array(9), 3);
  private readonly revealLine = new THREE.Line(this.revealLineGeometry, this.revealLineMaterial);
  private sceneManager: SceneManager | null = null;
  private distanceKm: number;
  private revealElapsedSeconds = 0;
  private revealing = false;
  private disposed = false;

  constructor(
    private readonly question: Readonly<DistanceQuestion>,
    initialDistanceKm = question.scale.minKm,
  ) {
    this.assertScale();
    this.first = this.createBody(question.bodies[0]);
    this.second = this.createBody(question.bodies[1]);
    this.secondGhost = new THREE.Mesh(this.second.mesh.geometry, this.ghostMaterial);
    this.distanceKm = this.clampDistance(initialDistanceKm);
    this.secondGhost.visible = false;
    this.revealLine.visible = false;
    this.revealLineGeometry.setAttribute('position', this.revealLinePositions);
  }

  initialize(sceneManager: SceneManager): void {
    if (this.disposed) {
      throw new Error('Cannot initialize a disposed DistanceMode');
    }
    if (this.sceneManager !== null) {
      throw new Error('DistanceMode is already initialized');
    }

    this.sceneManager = sceneManager;
    this.initializeBodyLabel(this.first);
    this.initializeBodyLabel(this.second);
    sceneManager.scene.add(
      this.first.mesh,
      this.second.mesh,
      this.secondGhost,
      this.revealLine,
      this.first.marker,
      this.second.marker,
      this.first.label!,
      this.second.label!,
    );
    this.positionBodies();
    this.update(0);
  }

  setDistanceKm(distanceKm: number): void {
    this.distanceKm = this.clampDistance(distanceKm);
    this.revealing = false;
    this.secondGhost.visible = false;
    this.revealLine.visible = false;
    this.positionBodies();
  }

  reveal(): void {
    if (this.disposed) {
      throw new Error('Cannot reveal a disposed DistanceMode');
    }
    if (this.sceneManager === null) {
      throw new Error('Cannot reveal before DistanceMode is initialized');
    }
    if (this.revealing) {
      return;
    }

    this.revealing = true;
    this.revealElapsedSeconds = 0;
    this.secondGhost.position.copy(this.second.mesh.position);
    this.secondGhost.visible = this.second.radiusKm > 0;
    this.revealLine.visible = true;
    this.updateRevealLine();
  }

  update(deltaSeconds: number): void {
    const manager = this.sceneManager;
    if (manager === null || this.disposed) {
      return;
    }

    const viewport = manager.renderer.getSize(new THREE.Vector2());
    if (viewport.x <= 0 || viewport.y <= 0) {
      return;
    }

    const camera = manager.camera;
    const verticalHalfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * camera.aspect);

    if (this.revealing) {
      this.updateReveal(deltaSeconds, viewport.y, verticalHalfFov, horizontalHalfFov);
      return;
    }

    this.frameCamera(viewport.y, verticalHalfFov, horizontalHalfFov);
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    const scene = this.sceneManager?.scene;
    scene?.remove(
      this.first.mesh,
      this.second.mesh,
      this.secondGhost,
      this.revealLine,
      this.first.marker,
      this.second.marker,
    );
    if (this.first.label !== null) {
      scene?.remove(this.first.label);
    }
    if (this.second.label !== null) {
      scene?.remove(this.second.label);
    }

    this.disposeBody(this.first);
    this.disposeBody(this.second);
    this.ghostMaterial.dispose();
    this.revealLineGeometry.dispose();
    this.revealLineMaterial.dispose();
    this.sceneManager = null;
  }

  private positionBodies(): void {
    const distance = this.toFramedDistanceKm(this.distanceKm);
    this.first.mesh.position.set(-distance / 2, 0, 0);
    this.second.mesh.position.set(distance / 2, 0, 0);
    this.first.marker.position.copy(this.first.mesh.position);
    this.second.marker.position.copy(this.second.mesh.position);
    this.first.label?.position.copy(this.first.mesh.position);
    this.second.label?.position.copy(this.second.mesh.position);
  }

  private updateReveal(
    deltaSeconds: number,
    viewportHeight: number,
    verticalHalfFov: number,
    horizontalHalfFov: number,
  ): void {
    this.revealElapsedSeconds += Math.max(0, deltaSeconds);
    const progress = THREE.MathUtils.clamp(
      this.revealElapsedSeconds / REVEAL_DURATION_SECONDS,
      0,
      1,
    );
    const easedProgress = progress * progress * (3 - 2 * progress);
    const targetSecondX =
      this.first.mesh.position.x + this.toFramedDistanceKm(this.question.targetKm);
    this.second.mesh.position.set(
      THREE.MathUtils.lerp(this.secondGhost.position.x, targetSecondX, easedProgress),
      0,
      0,
    );
    this.second.marker.position.copy(this.second.mesh.position);
    this.updateRevealLine();

    this.frameCamera(viewportHeight, verticalHalfFov, horizontalHalfFov);
  }

  private frameCamera(
    viewportHeight: number,
    verticalHalfFov: number,
    horizontalHalfFov: number,
  ): void {
    const camera = this.sceneManager?.camera;
    if (camera === undefined) {
      return;
    }

    const maxRadius = Math.max(this.first.radiusKm, this.second.radiusKm);
    const logarithmicFrameDistance = this.question.scale.maxKm;
    const minX = -logarithmicFrameDistance / 2 - this.first.radiusKm;
    const maxX = logarithmicFrameDistance / 2 + this.second.radiusKm;
    const centerX = (minX + maxX) / 2;
    const halfWidth = Math.max((maxX - minX) / 2, maxRadius, Number.EPSILON);
    const requiredDistance = Math.max(
      halfWidth / Math.tan(horizontalHalfFov),
      maxRadius / Math.tan(verticalHalfFov),
    );
    const cameraDistance = requiredDistance * CAMERA_MARGIN;

    camera.position.set(centerX, 0, cameraDistance);
    camera.lookAt(centerX, 0, 0);
    camera.near = Math.max(cameraDistance * 0.05, 0.001);
    camera.far = cameraDistance * 4 + maxRadius;
    camera.updateProjectionMatrix();

    this.updateBodyIndicators(this.first, viewportHeight, verticalHalfFov, camera);
    this.updateBodyIndicators(this.second, viewportHeight, verticalHalfFov, camera);
  }

  private updateRevealLine(): void {
    this.revealLinePositions.setXYZ(0, this.first.mesh.position.x, 0, 0);
    this.revealLinePositions.setXYZ(1, this.secondGhost.position.x, 0, 0);
    this.revealLinePositions.setXYZ(2, this.second.mesh.position.x, 0, 0);
    this.revealLinePositions.needsUpdate = true;
    this.revealLineGeometry.computeBoundingSphere();
  }

  private updateBodyIndicators(
    body: BodyVisual,
    viewportHeight: number,
    verticalHalfFov: number,
    camera: THREE.PerspectiveCamera,
  ): void {
    const depth = camera.position.distanceTo(body.mesh.position);
    const radiusPixels = (body.radiusKm * viewportHeight) / (2 * Math.tan(verticalHalfFov) * depth);
    const useMarker = radiusPixels < MARKER_THRESHOLD_PX;

    body.marker.visible = useMarker;
    if (body.label !== null) {
      body.label.visible = useMarker;
    }
    body.mesh.visible = body.radiusKm > 0 && !useMarker;
    if (!useMarker || body.label === null) {
      return;
    }

    const worldUnitsPerPixel = (2 * Math.tan(verticalHalfFov) * depth) / viewportHeight;
    const markerScale = (worldUnitsPerPixel * MARKER_RADIUS_PX) / 1.12;
    const labelScale = worldUnitsPerPixel * LABEL_HEIGHT_PX;
    body.marker.position.copy(body.mesh.position);
    body.marker.scale.setScalar(markerScale);
    body.label.position
      .copy(body.mesh.position)
      .add(new THREE.Vector3(markerScale, worldUnitsPerPixel * LABEL_OFFSET_PX, 0));
    body.label.scale.set(labelScale * 4, labelScale, 1);
  }

  private createBody(reference: BodyRef): BodyVisual {
    const radiusKm = bodyRadius(reference);
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radiusKm, SPHERE_SEGMENTS, SPHERE_SEGMENTS),
      new THREE.MeshStandardMaterial({
        color: reference.color ?? DEFAULT_BODY_COLOR,
        roughness: 0.88,
        metalness: 0,
      }),
    );
    const marker = this.createMarker(reference.color ?? DEFAULT_BODY_COLOR);

    return {
      reference,
      radiusKm,
      mesh,
      marker,
      label: null,
      labelTexture: null,
    };
  }

  private createMarker(
    color: string | number,
  ): THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial> {
    const marker = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.12, 4, 48),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.82,
        depthTest: false,
      }),
    );
    marker.visible = false;
    marker.renderOrder = 1;
    return marker;
  }

  private createLabel(name: string): { sprite: THREE.Sprite; texture: THREE.CanvasTexture } {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (context === null) {
      throw new Error('Cannot create a label without a 2D canvas context');
    }

    context.fillStyle = 'rgba(5, 7, 14, 0.78)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#f4f6fb';
    context.font = '600 44px system-ui, sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(name, canvas.width / 2, canvas.height / 2, canvas.width - 24);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
      }),
    );
    sprite.visible = false;
    sprite.renderOrder = 2;
    return { sprite, texture };
  }

  private initializeBodyLabel(body: BodyVisual): void {
    const label = this.createLabel(body.reference.name);
    body.label = label.sprite;
    body.labelTexture = label.texture;
  }

  private disposeBody(body: BodyVisual): void {
    body.mesh.geometry.dispose();
    body.mesh.material.dispose();
    body.marker.geometry.dispose();
    body.marker.material.dispose();
    body.label?.material.dispose();
    body.labelTexture?.dispose();
  }

  private assertScale(): void {
    const { minKm, maxKm } = this.question.scale;
    if (!Number.isFinite(minKm) || !Number.isFinite(maxKm) || minKm <= 0 || maxKm <= minKm) {
      throw new RangeError('Distance question scale must satisfy 0 < minKm < maxKm');
    }
    if (!Number.isFinite(this.question.targetKm) || this.question.targetKm <= 0) {
      throw new RangeError('Distance question targetKm must be a positive finite number');
    }
    if (this.question.targetKm < minKm || this.question.targetKm > maxKm) {
      throw new RangeError('Distance question targetKm must be inside its scale');
    }
  }

  private clampDistance(distanceKm: number): number {
    if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
      throw new RangeError('distanceKm must be a positive finite number');
    }
    return THREE.MathUtils.clamp(distanceKm, this.question.scale.minKm, this.question.scale.maxKm);
  }

  private toFramedDistanceKm(distanceKm: number): number {
    const { minKm, maxKm } = this.question.scale;
    const normalized = distanceKmToNormalized(distanceKm, minKm, maxKm);
    const minimumVisibleDistance = Math.min(
      maxKm,
      Math.max(minKm, this.first.radiusKm + this.second.radiusKm),
    );
    return THREE.MathUtils.lerp(minimumVisibleDistance, maxKm, normalized);
  }
}
