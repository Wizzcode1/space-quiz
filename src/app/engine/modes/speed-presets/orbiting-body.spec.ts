import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BodyRef } from '../../../core/questions/question.model';
import { OrbitingBodyPreset } from './orbiting-body';

const presets: OrbitingBodyPreset[] = [];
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

function createPreset(): { preset: OrbitingBodyPreset; scene: THREE.Scene } {
  const preset = new OrbitingBodyPreset(earth, 29.78);
  const scene = new THREE.Scene();
  presets.push(preset);
  preset.initialize(scene, new THREE.PerspectiveCamera());
  return { preset, scene };
}

describe('OrbitingBodyPreset', () => {
  it('builds a central body, orbiting subject, and orbit trail', () => {
    const { scene } = createPreset();

    expect(scene.getObjectByName('orbiting-body:central-body')).toBeTruthy();
    expect(scene.getObjectByName('orbiting-body:trail')).toBeTruthy();
    expect(scene.getObjectByName('orbiting-body:actual-orbit')).toBeTruthy();
  });

  it('compresses one target orbit into four seconds', () => {
    const { preset, scene } = createPreset();
    const orbit = scene.getObjectByName('orbiting-body:actual-orbit') as THREE.Group;

    preset.update(2, 29.78, 29.78);
    expect(orbit.rotation.y).toBeCloseTo(Math.PI);

    preset.update(2, 29.78, 29.78);
    expect(orbit.rotation.y).toBeCloseTo(Math.PI * 2);
  });

  it('shows the guess as a ghost while the true orbit continues on reveal', () => {
    const { preset, scene } = createPreset();
    const ghost = scene.getObjectByName('orbiting-body:ghost-orbit') as THREE.Group;

    preset.reveal();
    preset.update(1, 29.78, 14.89);

    expect(ghost.visible).toBe(true);
    expect(ghost.rotation.y).toBeCloseTo(
      (scene.getObjectByName('orbiting-body:actual-orbit') as THREE.Group).rotation.y / 2,
    );
  });

  it('disposes the trail geometry once', () => {
    const { preset, scene } = createPreset();
    const trail = scene.getObjectByName('orbiting-body:trail') as THREE.LineLoop;
    const dispose = vi.spyOn(trail.geometry, 'dispose');

    preset.dispose();
    preset.dispose();

    expect(dispose).toHaveBeenCalledOnce();
  });

  it('supports custom centralBody and orbitRadiusKm for non-Earth systems', () => {
    const europa: BodyRef = { id: 'europa', name: 'Europa', kind: 'moon', radiusKm: 1_560.8 };
    const jupiter: BodyRef = { id: 'jupiter', name: 'Jowisz', kind: 'planet', radiusKm: 69_911 };
    const preset = new OrbitingBodyPreset(europa, 13.74, {
      orbitRadiusKm: 670_900,
      centralBody: jupiter,
    });
    const scene = new THREE.Scene();
    presets.push(preset);
    preset.initialize(scene, new THREE.PerspectiveCamera());

    const central = scene.getObjectByName('orbiting-body:central-body');
    expect(central?.userData['centralBodyId']).toBe('jupiter');
  });
});
