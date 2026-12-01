import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BodyRef } from '../../../core/questions/question.model';
import { RotatingBodyPreset, ROTATING_BODY_TIME_COMPRESSION } from './rotating-body';

const presets: RotatingBodyPreset[] = [];
const earth: BodyRef = {
  id: 'earth',
  name: 'Ziemia',
  kind: 'planet',
  radiusKm: 6_371,
  color: '#238b83',
};

afterEach(() => {
  presets.splice(0).forEach((preset) => preset.dispose());
});

function createPreset(): { preset: RotatingBodyPreset; scene: THREE.Scene } {
  const preset = new RotatingBodyPreset(earth);
  const scene = new THREE.Scene();
  presets.push(preset);
  preset.initialize(scene, new THREE.PerspectiveCamera());
  return { preset, scene };
}

function rotation(scene: THREE.Scene, name: string): number {
  const object = scene.getObjectByName(name);
  return (object as THREE.Group).rotation.y;
}

describe('RotatingBodyPreset', () => {
  it('places actual markers at the equator and 52 degrees north', () => {
    const { scene } = createPreset();
    const equator = scene.getObjectByName('rotating-body:actual-marker:0') as THREE.Mesh;
    const north = scene.getObjectByName('rotating-body:actual-marker:52') as THREE.Mesh;

    expect(equator.position.y).toBeCloseTo(0);
    expect(north.position.y).toBeGreaterThan(0);
    expect(north.position.z).toBeLessThan(equator.position.z);
  });

  it('rotates using real-world seconds compressed by one hour', () => {
    const { preset, scene } = createPreset();

    preset.update(2, 0.465, 0.465);

    expect(rotation(scene, 'rotating-body:actual-rotation')).toBeCloseTo(
      (0.465 / earth.radiusKm!) * 2 * ROTATING_BODY_TIME_COMPRESSION,
    );
  });

  it('shows the guessed marker as a ghost against the true speed on reveal', () => {
    const { preset, scene } = createPreset();
    const actualStart = rotation(scene, 'rotating-body:actual-rotation');

    preset.reveal();
    preset.update(1, 0.93, 0.465);

    expect(rotation(scene, 'rotating-body:actual-rotation')).toBeCloseTo(
      actualStart + (0.93 / earth.radiusKm!) * ROTATING_BODY_TIME_COMPRESSION,
    );
    expect(rotation(scene, 'rotating-body:ghost-rotation')).toBeCloseTo(
      actualStart + (0.465 / earth.radiusKm!) * ROTATING_BODY_TIME_COMPRESSION,
    );
  });

  it('disposes owned marker resources once', () => {
    const { preset, scene } = createPreset();
    const marker = scene.getObjectByName('rotating-body:actual-marker:0') as THREE.Mesh;
    const disposeGeometry = vi.spyOn(marker.geometry, 'dispose');
    const disposeMaterial = vi.spyOn(marker.material as THREE.Material, 'dispose');

    preset.dispose();
    preset.dispose();

    expect(disposeGeometry).toHaveBeenCalledOnce();
    expect(disposeMaterial).toHaveBeenCalledOnce();
  });

  it('rejects a body without a positive radius', () => {
    expect(() => new RotatingBodyPreset({ ...earth, radiusKm: undefined })).toThrow(RangeError);
  });

  it('supports custom latitude markers and latitude-scaled rotation', () => {
    const preset = new RotatingBodyPreset(earth, { latitudeDeg: 60 });
    const scene = new THREE.Scene();
    presets.push(preset);
    preset.initialize(scene, new THREE.PerspectiveCamera());

    expect(scene.getObjectByName('rotating-body:actual-marker:60')).toBeTruthy();
    preset.update(1, 0.2325, 0.2325);
    expect(rotation(scene, 'rotating-body:actual-rotation')).toBeCloseTo(
      (0.2325 / (earth.radiusKm! * 0.5)) * ROTATING_BODY_TIME_COMPRESSION,
    );
  });
});
