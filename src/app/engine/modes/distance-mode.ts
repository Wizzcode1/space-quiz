import * as THREE from 'three';
import type { BodyRef, DistanceQuestion } from '../../core/questions/question.model';
import { distanceKmToNormalized } from '../../core/math/log-scale';
import { BodyFactory } from '../bodies/body-factory';
import type { RoundMode } from './round-mode.interface';
import type { SceneManager } from '../scene-manager';

const SPHERE_SEGMENTS = 36;
const WORLD_REF_SPAN = 100;
const HORIZONTAL_CAMERA_MARGIN = 1.25;
const VERTICAL_CAMERA_MARGIN = 2.0;
const REVEAL_VERTICAL_CAMERA_MARGIN = 2.6;
const REVEAL_VERTICAL_SHIFT = 0.22;
const REVEAL_MAX_TOP_FRACTION = 0.34;
const TRUE_SCALE_RATIO_THRESHOLD = 0.01;
const VAST_MIN_WORLD_SPAN = 18;
const VAST_MAX_WORLD_SPAN = 84;
const VAST_BASE_RADIUS_PX = 14;
const VAST_MIN_RADIUS_PX = 10;
const VAST_MAX_RADIUS_PX = 20;
const MARKER_THRESHOLD_PX = 8;
const MARKER_RADIUS_PX = 8;
const LABEL_HEIGHT_PX = 22;
const LABEL_OFFSET_PX = 16;
const BODY_ROTATION_RADIANS_PER_SECOND = 0.12;
const REVEAL_DURATION_SECONDS = 1.5;
const DEFAULT_BODY_COLOR = 0x999da6;

interface BodyVisual {
  readonly reference: BodyRef;
  readonly radiusKm: number;
  readonly visual: THREE.Group;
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
  private readonly bodyFactory = new BodyFactory();
  private readonly first: BodyVisual;
  private readonly second: BodyVisual;
  private readonly trueScale: boolean;
  private readonly ghostGeometry = new THREE.SphereGeometry(1, SPHERE_SEGMENTS, SPHERE_SEGMENTS);
  private readonly ghostMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8dce4,
    roughness: 0.92,
    metalness: 0,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  private readonly secondGhost: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  private readonly secondGhostMarker: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  private readonly revealLineGeometry = new THREE.BufferGeometry();
  private readonly revealLineMaterial = new THREE.LineBasicMaterial({
    color: 0xd8dce4,
    transparent: true,
    opacity: 0.6,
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
    const maxRadiusKm = Math.max(this.first.radiusKm, this.second.radiusKm);
    this.trueScale =
      maxRadiusKm > 0 && maxRadiusKm / question.scale.minKm >= TRUE_SCALE_RATIO_THRESHOLD;
    this.secondGhost = new THREE.Mesh(this.ghostGeometry, this.ghostMaterial);
    this.secondGhostMarker = this.createMarker(0xd8dce4, 0.48);
    this.distanceKm = this.clampDistance(initialDistanceKm);
    this.secondGhost.visible = false;
    this.secondGhostMarker.visible = false;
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
      this.first.visual,
      this.second.visual,
      this.secondGhost,
      this.secondGhostMarker,
      this.revealLine,
      this.first.marker,
      this.second.marker,
    );
    if (this.first.label !== null) {
      sceneManager.scene.add(this.first.label);
    }
    if (this.second.label !== null) {
      sceneManager.scene.add(this.second.label);
    }
    this.update(0);
  }

  setDistanceKm(distanceKm: number): void {
    this.distanceKm = this.clampDistance(distanceKm);
    this.revealing = false;
    this.revealElapsedSeconds = 0;
    this.secondGhost.visible = false;
    this.secondGhostMarker.visible = false;
    this.revealLine.visible = false;
    if (this.sceneManager !== null && !this.disposed) {
      this.update(0);
    }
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
    this.revealLine.visible = true;
    this.update(0);
  }

  update(deltaSeconds: number): void {
    const manager = this.sceneManager;
    if (manager === null || this.disposed) {
      return;
    }

    const dt = Math.max(0, deltaSeconds);
    if (dt > 0) {
      this.first.visual.rotation.y += dt * BODY_ROTATION_RADIANS_PER_SECOND;
      this.second.visual.rotation.y += dt * BODY_ROTATION_RADIANS_PER_SECOND;
    }

    const viewport = manager.renderer.getSize(new THREE.Vector2());
    if (viewport.x <= 0 || viewport.y <= 0) {
      return;
    }

    const camera = manager.camera;
    const verticalHalfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * camera.aspect);

    let easedRevealProgress = 0;
    if (this.revealing) {
      this.revealElapsedSeconds += dt;
      const progress = THREE.MathUtils.clamp(
        this.revealElapsedSeconds / REVEAL_DURATION_SECONDS,
        0,
        1,
      );
      easedRevealProgress = progress * progress * (3 - 2 * progress);
    }

    if (this.trueScale) {
      this.layoutTrueScale(
        viewport.y,
        verticalHalfFov,
        horizontalHalfFov,
        camera,
        easedRevealProgress,
      );
      return;
    }

    this.layoutVastScale(
      viewport.y,
      verticalHalfFov,
      horizontalHalfFov,
      camera,
      easedRevealProgress,
    );
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    const scene = this.sceneManager?.scene;
    scene?.remove(
      this.first.visual,
      this.second.visual,
      this.secondGhost,
      this.secondGhostMarker,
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
    this.bodyFactory.dispose();
    this.ghostGeometry.dispose();
    this.ghostMaterial.dispose();
    this.secondGhostMarker.geometry.dispose();
    this.secondGhostMarker.material.dispose();
    this.revealLineGeometry.dispose();
    this.revealLineMaterial.dispose();
    this.sceneManager = null;
  }

  private layoutTrueScale(
    viewportHeight: number,
    verticalHalfFov: number,
    horizontalHalfFov: number,
    camera: THREE.PerspectiveCamera,
    easedRevealProgress: number,
  ): void {
    const firstXKm = -this.distanceKm / 2;
    const ghostXKm = this.distanceKm / 2;
    const targetSecondXKm = firstXKm + this.question.targetKm;
    const secondXKm = this.revealing
      ? THREE.MathUtils.lerp(ghostXKm, targetSecondXKm, easedRevealProgress)
      : ghostXKm;

    const minXKm = this.revealing
      ? Math.min(
          firstXKm - this.first.radiusKm,
          ghostXKm - this.second.radiusKm,
          secondXKm - this.second.radiusKm,
        )
      : firstXKm - this.first.radiusKm;
    const maxXKm = this.revealing
      ? Math.max(
          firstXKm + this.first.radiusKm,
          ghostXKm + this.second.radiusKm,
          secondXKm + this.second.radiusKm,
        )
      : secondXKm + this.second.radiusKm;

    const maxRadiusKm = Math.max(this.first.radiusKm, this.second.radiusKm);
    const spanKm = Math.max(maxXKm - minXKm, maxRadiusKm * 2, Number.EPSILON);
    const centerXKm = (minXKm + maxXKm) / 2;
    const worldPerKm = WORLD_REF_SPAN / spanKm;

    const firstWorldX = (firstXKm - centerXKm) * worldPerKm;
    const secondWorldX = (secondXKm - centerXKm) * worldPerKm;
    const ghostWorldX = (ghostXKm - centerXKm) * worldPerKm;
    const firstWorldRadius = this.first.radiusKm * worldPerKm;
    const secondWorldRadius = this.second.radiusKm * worldPerKm;
    const maxWorldRadius = maxRadiusKm * worldPerKm;

    const halfWidthWorld = WORLD_REF_SPAN / 2;
    const horizontalDistance =
      (halfWidthWorld / Math.tan(horizontalHalfFov)) * HORIZONTAL_CAMERA_MARGIN;
    const verticalMargin = this.revealing ? REVEAL_VERTICAL_CAMERA_MARGIN : VERTICAL_CAMERA_MARGIN;
    const verticalDistance = (maxWorldRadius / Math.tan(verticalHalfFov)) * verticalMargin;
    const cameraDistance = Math.max(horizontalDistance, verticalDistance);

    const visibleHeight = 2 * cameraDistance * Math.tan(verticalHalfFov);
    const maxVerticalShift = Math.max(0, visibleHeight * REVEAL_MAX_TOP_FRACTION - maxWorldRadius);
    const cameraY = this.revealing
      ? -Math.min(visibleHeight * REVEAL_VERTICAL_SHIFT, maxVerticalShift) * easedRevealProgress
      : 0;

    camera.position.set(0, cameraY, cameraDistance);
    camera.lookAt(0, cameraY, 0);
    camera.near = Math.max(cameraDistance * 0.01, 0.05);
    camera.far = cameraDistance * 6 + maxWorldRadius * 4;
    camera.updateProjectionMatrix();

    this.applyBodyTransform(
      this.first,
      firstWorldX,
      firstWorldRadius,
      viewportHeight,
      verticalHalfFov,
      camera,
      false,
    );
    const secondUsesMarker = this.applyBodyTransform(
      this.second,
      secondWorldX,
      secondWorldRadius,
      viewportHeight,
      verticalHalfFov,
      camera,
      false,
    );

    if (this.revealing) {
      this.secondGhost.position.set(ghostWorldX, 0, 0);
      this.secondGhost.scale.setScalar(Math.max(secondWorldRadius, Number.EPSILON));
      this.secondGhost.visible = secondWorldRadius > 0;

      const ghostDepth = Math.abs(camera.position.z - this.secondGhost.position.z);
      const ghostUnitsPerPx = (2 * Math.tan(verticalHalfFov) * ghostDepth) / viewportHeight;
      this.secondGhostMarker.position.set(ghostWorldX, 0, 0);
      this.secondGhostMarker.scale.setScalar(ghostUnitsPerPx * MARKER_RADIUS_PX);
      this.secondGhostMarker.visible = secondUsesMarker;
      this.updateRevealLine(firstWorldX, ghostWorldX, secondWorldX);
    } else {
      this.secondGhost.visible = false;
      this.secondGhostMarker.visible = false;
      this.revealLine.visible = false;
    }
  }

  private layoutVastScale(
    viewportHeight: number,
    verticalHalfFov: number,
    horizontalHalfFov: number,
    camera: THREE.PerspectiveCamera,
    easedRevealProgress: number,
  ): void {
    const guessSpan = this.toVastVisualSpan(this.distanceKm);
    const targetSpan = this.toVastVisualSpan(this.question.targetKm);
    const firstWorldX = -guessSpan / 2;
    const ghostWorldX = guessSpan / 2;
    const targetSecondX = firstWorldX + targetSpan;
    const secondWorldX = this.revealing
      ? THREE.MathUtils.lerp(ghostWorldX, targetSecondX, easedRevealProgress)
      : ghostWorldX;

    const minX = this.revealing
      ? Math.min(-WORLD_REF_SPAN / 2, firstWorldX, ghostWorldX, secondWorldX)
      : -WORLD_REF_SPAN / 2;
    const maxX = this.revealing
      ? Math.max(WORLD_REF_SPAN / 2, firstWorldX, ghostWorldX, secondWorldX)
      : WORLD_REF_SPAN / 2;
    const centerX = (minX + maxX) / 2;
    const halfWidthWorld = Math.max((maxX - minX) / 2, WORLD_REF_SPAN / 2);
    const cameraDistance =
      (halfWidthWorld / Math.tan(horizontalHalfFov)) * HORIZONTAL_CAMERA_MARGIN;
    const visibleHeight = 2 * cameraDistance * Math.tan(verticalHalfFov);
    const cameraY = this.revealing
      ? -visibleHeight * REVEAL_VERTICAL_SHIFT * easedRevealProgress
      : 0;

    camera.position.set(centerX, cameraY, cameraDistance);
    camera.lookAt(centerX, cameraY, 0);
    camera.near = Math.max(cameraDistance * 0.01, 0.05);
    camera.far = cameraDistance * 6;
    camera.updateProjectionMatrix();

    const unitsPerPx = (2 * Math.tan(verticalHalfFov) * cameraDistance) / viewportHeight;
    const [firstPx, secondPx] = this.vastBodyRadiiPx();
    const firstWorldRadius = firstPx * unitsPerPx;
    const secondWorldRadius = secondPx * unitsPerPx;

    this.applyBodyTransform(
      this.first,
      firstWorldX,
      firstWorldRadius,
      viewportHeight,
      verticalHalfFov,
      camera,
      true,
    );
    this.applyBodyTransform(
      this.second,
      secondWorldX,
      secondWorldRadius,
      viewportHeight,
      verticalHalfFov,
      camera,
      true,
    );

    if (this.revealing) {
      this.secondGhost.position.set(ghostWorldX, 0, 0);
      this.secondGhost.scale.setScalar(secondWorldRadius * 0.72);
      this.secondGhost.visible = true;
      this.secondGhostMarker.position.set(ghostWorldX, 0, 0);
      this.secondGhostMarker.scale.setScalar(secondWorldRadius * 1.25);
      this.secondGhostMarker.visible = true;
      this.updateRevealLine(firstWorldX, ghostWorldX, secondWorldX);
    } else {
      this.secondGhost.visible = false;
      this.secondGhostMarker.visible = false;
      this.revealLine.visible = false;
    }
  }

  private applyBodyTransform(
    body: BodyVisual,
    worldX: number,
    worldRadius: number,
    viewportHeight: number,
    verticalHalfFov: number,
    camera: THREE.PerspectiveCamera,
    forceMarker: boolean,
  ): boolean {
    body.visual.position.set(worldX, 0, 0);
    body.visual.visible = worldRadius > 0;
    body.visual.scale.setScalar(Math.max(worldRadius, Number.EPSILON));

    const depth = Math.abs(camera.position.z - body.visual.position.z);
    const worldUnitsPerPixel = (2 * Math.tan(verticalHalfFov) * depth) / viewportHeight;
    const radiusPixels = worldRadius / Math.max(worldUnitsPerPixel, Number.EPSILON);
    const useMarker = forceMarker || radiusPixels < MARKER_THRESHOLD_PX;

    body.marker.position.set(worldX, 0, 0);
    body.marker.visible = useMarker;
    const markerRadiusWorld = forceMarker
      ? worldRadius * 1.28
      : worldUnitsPerPixel * MARKER_RADIUS_PX;
    if (useMarker) {
      body.marker.scale.setScalar(markerRadiusWorld);
    }

    if (body.label !== null) {
      const topRadius = useMarker ? Math.max(worldRadius, markerRadiusWorld) : worldRadius;
      const labelHeightWorld = worldUnitsPerPixel * LABEL_HEIGHT_PX;
      const labelOffsetWorld = topRadius + worldUnitsPerPixel * LABEL_OFFSET_PX;
      body.label.visible = true;
      body.label.position.set(worldX, labelOffsetWorld, 0);
      body.label.scale.set(labelHeightWorld * 4, labelHeightWorld, 1);
    }

    return useMarker;
  }

  private vastBodyRadiiPx(): readonly [number, number] {
    const firstR = this.first.radiusKm;
    const secondR = this.second.radiusKm;
    if (firstR <= 0 || secondR <= 0) {
      return [VAST_BASE_RADIUS_PX, VAST_BASE_RADIUS_PX];
    }

    const logRatio = THREE.MathUtils.clamp(Math.log10(firstR / secondR), -3, 3) / 3;
    const firstPx = THREE.MathUtils.clamp(
      VAST_BASE_RADIUS_PX + logRatio * 4,
      VAST_MIN_RADIUS_PX,
      VAST_MAX_RADIUS_PX,
    );
    const secondPx = THREE.MathUtils.clamp(
      VAST_BASE_RADIUS_PX - logRatio * 4,
      VAST_MIN_RADIUS_PX,
      VAST_MAX_RADIUS_PX,
    );
    return [firstPx, secondPx];
  }

  private updateRevealLine(firstX: number, ghostX: number, secondX: number): void {
    this.revealLinePositions.setXYZ(0, firstX, 0, 0);
    this.revealLinePositions.setXYZ(1, ghostX, 0, 0);
    this.revealLinePositions.setXYZ(2, secondX, 0, 0);
    this.revealLinePositions.needsUpdate = true;
    this.revealLineGeometry.computeBoundingSphere();
  }

  private createBody(reference: BodyRef): BodyVisual {
    const radiusKm = bodyRadius(reference);
    const visual = this.bodyFactory.create({ ...reference, radiusKm: undefined });
    const marker = this.createMarker(reference.color ?? DEFAULT_BODY_COLOR, 0.78);

    return {
      reference,
      radiusKm,
      visual,
      marker,
      label: null,
      labelTexture: null,
    };
  }

  private createMarker(
    color: string | number,
    opacity: number,
  ): THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial> {
    const marker = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.1, 8, 48),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthTest: false,
      }),
    );
    marker.visible = false;
    marker.renderOrder = 1;
    return marker;
  }

  private createLabel(name: string): { sprite: THREE.Sprite; texture: THREE.CanvasTexture } | null {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (context === null) {
      return null;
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
    if (label === null) {
      return;
    }
    body.label = label.sprite;
    body.labelTexture = label.texture;
  }

  private disposeBody(body: BodyVisual): void {
    this.bodyFactory.disposeBody(body.visual);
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

  private toVastVisualSpan(distanceKm: number): number {
    const { minKm, maxKm } = this.question.scale;
    const normalized = distanceKmToNormalized(distanceKm, minKm, maxKm);
    return THREE.MathUtils.lerp(VAST_MIN_WORLD_SPAN, VAST_MAX_WORLD_SPAN, normalized);
  }
}
