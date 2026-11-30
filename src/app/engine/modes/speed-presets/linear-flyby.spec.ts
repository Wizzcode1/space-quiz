import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import type { BodyRef } from '../../../core/questions/question.model';
import { LinearFlybyPreset } from './linear-flyby';

const presets: LinearFlybyPreset[] = [];
const probe: BodyRef = {
  id: 'voyager-1',
  name: 'Voyager 1',
  kind: 'probe',
  color: '#d9e2ef',
};
const light: BodyRef = {
  id: 'light',
  name: 'Impuls światła',
  kind: 'spacecraft',
  color: '#fff1a8',
};

afterEach(() => {
  presets.splice(0).forEach((preset) => preset.dispose());
});

function createPreset(
  reference = probe,
  targetSpeedKmS = 17,
): {
  preset: LinearFlybyPreset;
  scene: THREE.Scene;
} {
  const preset = new LinearFlybyPreset(reference, targetSpeedKmS);
  const scene = new THREE.Scene();
  presets.push(preset);
  preset.initialize(scene, new THREE.PerspectiveCamera());
  return { preset, scene };
}

describe('LinearFlybyPreset', () => {
  it('places the subject and airplane on separate flyby tracks', () => {
    const { scene } = createPreset();

    expect(scene.getObjectByName('linear-flyby:subject-track')).toBeTruthy();
    expect(scene.getObjectByName('linear-flyby:comparison-track')).toBeTruthy();
    expect(scene.getObjectByName('linear-flyby:airplane')).toBeTruthy();
  });

  it('moves a target-speed subject across the track in four seconds', () => {
    const { preset, scene } = createPreset();
    const subject = scene.getObjectByName('linear-flyby:actual') as THREE.Group;

    preset.update(2, 17, 17);

    expect(subject.position.x).toBeCloseTo(0);
  });

  it('starts a guessed ghost when the true flyby is revealed', () => {
    const { preset, scene } = createPreset();
    const actual = scene.getObjectByName('linear-flyby:actual') as THREE.Group;
    const ghost = scene.getObjectByName('linear-flyby:ghost') as THREE.Group;

    preset.update(1, 17, 17);
    const guessedPosition = actual.position.x;
    preset.reveal();
    preset.update(1, 17, 8.5);

    expect(ghost.visible).toBe(true);
    expect(ghost.position.x).toBeLessThan(actual.position.x);
    expect(ghost.position.x).toBeGreaterThan(guessedPosition);
  });

  it('shows Earth and the Moon for a light-speed pulse', () => {
    const { scene } = createPreset(light, 299_792.458);

    expect(scene.getObjectByName('linear-flyby:endpoint:earth')).toBeTruthy();
    expect(scene.getObjectByName('linear-flyby:endpoint:moon')).toBeTruthy();
  });
});
