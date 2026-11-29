import * as THREE from 'three';
import { ROUND_1 } from '../../core/data/rounds.data';
import type { RoundMode } from './round-mode.interface';
import type { SceneManager } from '../scene-manager';

const SPHERE_SEGMENTS = 48;
const CAMERA_MARGIN = 1.12;
const MARKER_THRESHOLD_PX = 8;
const MARKER_RADIUS_PX = 5;
const REVEAL_DURATION_SECONDS = 1.5;

export class DistanceMode implements RoundMode {
  private readonly earthGeometry = new THREE.SphereGeometry(
    ROUND_1.earthRadiusKm,
    SPHERE_SEGMENTS,
    SPHERE_SEGMENTS,
  );
  private readonly earthMaterial = new THREE.MeshStandardMaterial({
    color: 0x238b83,
    roughness: 0.82,
    metalness: 0,
  });
  private readonly moonGeometry = new THREE.SphereGeometry(
    ROUND_1.moonRadiusKm,
    SPHERE_SEGMENTS,
    SPHERE_SEGMENTS,
  );
  private readonly moonMaterial = new THREE.MeshStandardMaterial({
    color: 0x999da6,
    roughness: 0.92,
    metalness: 0,
  });
  private readonly ghostMaterial = new THREE.MeshStandardMaterial({
    color: 0xd8dce4,
    roughness: 0.92,
    metalness: 0,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  private readonly earth = new THREE.Mesh(this.earthGeometry, this.earthMaterial);
  private readonly moon = new THREE.Mesh(this.moonGeometry, this.moonMaterial);
  private readonly moonGhost = new THREE.Mesh(this.moonGeometry, this.ghostMaterial);
  private readonly revealLineGeometry = new THREE.BufferGeometry();
  private readonly revealLineMaterial = new THREE.LineBasicMaterial({
    color: 0xd8dce4,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  private readonly revealLinePositions = new THREE.Float32BufferAttribute(
    new Float32Array(9),
    3,
  );
  private readonly revealLine = new THREE.Line(
    this.revealLineGeometry,
    this.revealLineMaterial,
  );
  private readonly earthMarker = this.createMarker(0x6bbaff);
  private readonly moonMarker = this.createMarker(0xd8dce4);
  private sceneManager: SceneManager | null = null;
  private distanceKm: number;
  private revealElapsedSeconds = 0;
  private revealing = false;
  private disposed = false;

  constructor(initialDistanceKm = ROUND_1.minDistanceKm) {
    this.distanceKm = this.clampDistance(initialDistanceKm);
    this.moonGhost.visible = false;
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
    sceneManager.scene.add(
      this.earth,
      this.moon,
      this.moonGhost,
      this.revealLine,
      this.earthMarker,
      this.moonMarker,
    );
    this.positionBodies();
    this.update(0);
  }

  setDistanceKm(distanceKm: number): void {
    this.distanceKm = this.clampDistance(distanceKm);
    this.revealing = false;
    this.moonGhost.visible = false;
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
    this.moonGhost.position.copy(this.moon.position);
    this.moonGhost.visible = true;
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
    const horizontalHalfFov = Math.atan(
      Math.tan(verticalHalfFov) * camera.aspect,
    );

    if (this.revealing) {
      this.updateReveal(deltaSeconds, viewport.y, verticalHalfFov, horizontalHalfFov);
      return;
    }

    const halfWidth = this.distanceKm / 2 + ROUND_1.earthRadiusKm;
    const requiredDistance = Math.max(
      halfWidth / Math.tan(horizontalHalfFov),
      ROUND_1.earthRadiusKm / Math.tan(verticalHalfFov),
    );
    camera.position.set(0, 0, requiredDistance * CAMERA_MARGIN);
    camera.lookAt(0, 0, 0);

    this.updateMarker(
      this.earthMarker,
      ROUND_1.earthRadiusKm,
      this.earth.position,
      viewport.y,
      verticalHalfFov,
      camera,
    );
    this.updateMarker(
      this.moonMarker,
      ROUND_1.moonRadiusKm,
      this.moon.position,
      viewport.y,
      verticalHalfFov,
      camera,
    );
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    const scene = this.sceneManager?.scene;
    scene?.remove(
      this.earth,
      this.moon,
      this.moonGhost,
      this.revealLine,
      this.earthMarker,
      this.moonMarker,
    );
    this.earthGeometry.dispose();
    this.earthMaterial.dispose();
    this.moonGeometry.dispose();
    this.moonMaterial.dispose();
    this.ghostMaterial.dispose();
    this.revealLineGeometry.dispose();
    this.revealLineMaterial.dispose();
    this.earthMarker.geometry.dispose();
    this.earthMarker.material.dispose();
    this.moonMarker.geometry.dispose();
    this.moonMarker.material.dispose();
    this.sceneManager = null;
  }

  private positionBodies(): void {
    this.earth.position.set(-this.distanceKm / 2, 0, 0);
    this.moon.position.set(this.distanceKm / 2, 0, 0);
    this.earthMarker.position.copy(this.earth.position);
    this.moonMarker.position.copy(this.moon.position);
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
    const targetMoonX = this.earth.position.x + ROUND_1.targetDistanceKm;
    this.moon.position.set(
      THREE.MathUtils.lerp(
        this.moonGhost.position.x,
        targetMoonX,
        easedProgress,
      ),
      0,
      0,
    );
    this.moonMarker.position.copy(this.moon.position);
    this.updateRevealLine();

    const minX = Math.min(
      this.earth.position.x - ROUND_1.earthRadiusKm,
      this.moonGhost.position.x - ROUND_1.moonRadiusKm,
      this.moon.position.x - ROUND_1.moonRadiusKm,
    );
    const maxX = Math.max(
      this.earth.position.x + ROUND_1.earthRadiusKm,
      this.moonGhost.position.x + ROUND_1.moonRadiusKm,
      this.moon.position.x + ROUND_1.moonRadiusKm,
    );
    const centerX = (minX + maxX) / 2;
    const halfWidth = (maxX - minX) / 2;
    const requiredDistance = Math.max(
      halfWidth / Math.tan(horizontalHalfFov),
      ROUND_1.earthRadiusKm / Math.tan(verticalHalfFov),
    );
    const camera = this.sceneManager?.camera;
    if (camera === undefined) {
      return;
    }
    camera.position.set(centerX, 0, requiredDistance * CAMERA_MARGIN);
    camera.lookAt(centerX, 0, 0);
    this.updateMarker(
      this.earthMarker,
      ROUND_1.earthRadiusKm,
      this.earth.position,
      viewportHeight,
      verticalHalfFov,
      camera,
    );
    this.updateMarker(
      this.moonMarker,
      ROUND_1.moonRadiusKm,
      this.moon.position,
      viewportHeight,
      verticalHalfFov,
      camera,
    );
  }

  private updateRevealLine(): void {
    this.revealLinePositions.setXYZ(0, this.earth.position.x, 0, 0);
    this.revealLinePositions.setXYZ(1, this.moonGhost.position.x, 0, 0);
    this.revealLinePositions.setXYZ(2, this.moon.position.x, 0, 0);
    this.revealLinePositions.needsUpdate = true;
    this.revealLineGeometry.computeBoundingSphere();
  }

  private updateMarker(
    marker: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>,
    bodyRadiusKm: number,
    bodyPosition: THREE.Vector3,
    viewportHeight: number,
    verticalHalfFov: number,
    camera: THREE.PerspectiveCamera,
  ): void {
    const depth = camera.position.distanceTo(bodyPosition);
    const diameterPixels =
      (bodyRadiusKm * viewportHeight) / (Math.tan(verticalHalfFov) * depth);
    marker.visible = diameterPixels < MARKER_THRESHOLD_PX;
    if (marker.visible) {
      const worldUnitsPerPixel =
        (2 * Math.tan(verticalHalfFov) * depth) / viewportHeight;
      marker.scale.setScalar(
        (worldUnitsPerPixel * MARKER_RADIUS_PX) / 1.12,
      );
    }
  }

  private createMarker(color: number): THREE.Mesh<
    THREE.TorusGeometry,
    THREE.MeshBasicMaterial
  > {
    const marker = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.12, 4, 48),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.72,
        depthTest: false,
      }),
    );
    marker.visible = false;
    marker.renderOrder = 1;
    return marker;
  }

  private clampDistance(distanceKm: number): number {
    if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
      throw new RangeError('distanceKm must be a positive finite number');
    }
    return THREE.MathUtils.clamp(
      distanceKm,
      ROUND_1.minDistanceKm,
      ROUND_1.maxDistanceKm,
    );
  }
}
