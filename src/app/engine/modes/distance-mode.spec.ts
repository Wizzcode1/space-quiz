import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { D01, DISTANCE_QUESTIONS } from '../../core/data/questions/distance.data';
import type { SceneManager } from '../scene-manager';
import { DistanceMode } from './distance-mode';

function createFakeSceneManager(width: number, height: number): SceneManager {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 1, 20_000_000);
  const renderer = {
    getSize: (target: THREE.Vector2) => target.set(width, height),
  } as unknown as THREE.WebGLRenderer;

  return { scene, camera, renderer } as unknown as SceneManager;
}

function projectedRadiusPx(
  visual: THREE.Object3D,
  camera: THREE.PerspectiveCamera,
  viewportHeight: number,
): number {
  const depth = Math.abs(camera.position.z - visual.position.z);
  const verticalHalfFov = THREE.MathUtils.degToRad(camera.fov / 2);
  const worldUnitsPerPixel = (2 * Math.tan(verticalHalfFov) * depth) / viewportHeight;
  return visual.scale.x / worldUnitsPerPixel;
}

function projectToNdc(position: THREE.Vector3, camera: THREE.PerspectiveCamera): THREE.Vector3 {
  camera.updateMatrixWorld();
  return position.clone().project(camera);
}

describe('DistanceMode', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('frames Earth and Moon at clearly visible sizes on startup (mobile & desktop)', () => {
    for (const [width, height, minEarthPx, minMoonPx] of [
      [390, 844, 40, 12],
      [1280, 800, 80, 20],
    ] as const) {
      const manager = createFakeSceneManager(width, height);
      const mode = new DistanceMode(D01, D01.scale.minKm);
      mode.initialize(manager);

      const earth = manager.scene.getObjectByName('body:earth')!;
      const moon = manager.scene.getObjectByName('body:moon')!;

      expect(earth.visible).toBe(true);
      expect(moon.visible).toBe(true);

      const earthRadiusPx = projectedRadiusPx(earth, manager.camera, height);
      const moonRadiusPx = projectedRadiusPx(moon, manager.camera, height);

      expect(earthRadiusPx).toBeGreaterThan(minEarthPx);
      expect(moonRadiusPx).toBeGreaterThan(minMoonPx);
      expect(earth.position.x).toBeLessThan(moon.position.x);

      const earthNdc = projectToNdc(earth.position, manager.camera);
      const moonNdc = projectToNdc(moon.position, manager.camera);
      expect(Math.abs(earthNdc.x)).toBeLessThan(0.95);
      expect(Math.abs(moonNdc.x)).toBeLessThan(0.95);

      mode.dispose();
    }
  });

  it('zooms out dynamically as distance increases and frames all bodies cleanly during reveal', () => {
    const manager = createFakeSceneManager(390, 844);
    const mode = new DistanceMode(D01, D01.scale.minKm);
    mode.initialize(manager);

    const earth = manager.scene.getObjectByName('body:earth')!;
    const moon = manager.scene.getObjectByName('body:moon')!;
    const initialEarthPx = projectedRadiusPx(earth, manager.camera, 844);

    mode.setDistanceKm(D01.targetKm);
    const targetEarthPx = projectedRadiusPx(earth, manager.camera, 844);
    expect(targetEarthPx).toBeLessThan(initialEarthPx * 0.25);

    mode.setDistanceKm(D01.scale.minKm);
    mode.reveal();
    mode.update(1.5);

    const earthNdc = projectToNdc(earth.position, manager.camera);
    const moonNdc = projectToNdc(moon.position, manager.camera);
    expect(Math.abs(earthNdc.x)).toBeLessThan(0.95);
    expect(Math.abs(moonNdc.x)).toBeLessThan(0.95);
    // Bodies sit in the upper open area above the reveal sheet.
    expect(earthNdc.y).toBeGreaterThan(0.2);
    expect(moonNdc.y).toBeGreaterThan(0.2);

    mode.dispose();
  });

  it('separates bodies visibly and keeps camera clip planes healthy for vast galactic scales', () => {
    const andromedaQuestion = DISTANCE_QUESTIONS.find((q) => q.id === 'D19')!;
    const manager = createFakeSceneManager(390, 844);
    const mode = new DistanceMode(andromedaQuestion, andromedaQuestion.scale.minKm);
    mode.initialize(manager);

    const milkyWay = manager.scene.getObjectByName('body:milky-way')!;
    const andromeda = manager.scene.getObjectByName('body:andromeda')!;

    expect(manager.camera.near).toBeGreaterThan(0);
    expect(manager.camera.far).toBeLessThan(10_000);

    const minSeparation = andromeda.position.x - milkyWay.position.x;
    expect(minSeparation).toBeGreaterThan(10);
    expect(projectedRadiusPx(milkyWay, manager.camera, 844)).toBeGreaterThanOrEqual(10);

    mode.setDistanceKm(andromedaQuestion.scale.maxKm);
    const maxSeparation = andromeda.position.x - milkyWay.position.x;
    expect(maxSeparation).toBeGreaterThan(minSeparation * 3);

    mode.setDistanceKm(andromedaQuestion.scale.minKm);
    mode.reveal();
    mode.update(1.5);
    expect(Math.abs(projectToNdc(milkyWay.position, manager.camera).x)).toBeLessThan(0.95);
    expect(Math.abs(projectToNdc(andromeda.position, manager.camera).x)).toBeLessThan(0.95);

    mode.dispose();
  });

  it('frames every distance question in the bank with visible bodies inside the viewport', () => {
    for (const question of DISTANCE_QUESTIONS) {
      const manager = createFakeSceneManager(390, 844);
      const mode = new DistanceMode(question, question.scale.minKm);
      mode.initialize(manager);

      const first = manager.scene.getObjectByName(`body:${question.bodies[0].id}`)!;
      const second = manager.scene.getObjectByName(`body:${question.bodies[1].id}`)!;

      expect(first).toBeTruthy();
      expect(second).toBeTruthy();
      expect(first.position.x).toBeLessThan(second.position.x);
      expect(Math.abs(projectToNdc(first.position, manager.camera).x)).toBeLessThan(0.95);
      expect(Math.abs(projectToNdc(second.position, manager.camera).x)).toBeLessThan(0.95);

      mode.reveal();
      mode.update(1.5);
      expect(Math.abs(projectToNdc(first.position, manager.camera).x)).toBeLessThan(0.95);
      expect(Math.abs(projectToNdc(second.position, manager.camera).x)).toBeLessThan(0.95);
      expect(Number.isFinite(manager.camera.position.z)).toBe(true);
      expect(manager.camera.near).toBeGreaterThan(0);
      expect(manager.camera.far).toBeGreaterThan(manager.camera.near);

      mode.dispose();
    }
  });

  it('cleans up scene objects on dispose and tolerates repeated dispose', () => {
    const manager = createFakeSceneManager(800, 600);
    const mode = new DistanceMode(D01, D01.scale.minKm);
    mode.initialize(manager);
    expect(manager.scene.children.length).toBeGreaterThan(0);

    mode.dispose();
    expect(manager.scene.children).toHaveLength(0);
    expect(() => mode.dispose()).not.toThrow();
  });
});
