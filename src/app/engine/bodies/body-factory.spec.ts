import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BodyKind, BodyRef } from '../../core/questions/question.model';
import { BodyFactory, setMaterialOpacity, temperatureToColor } from './body-factory';

const factories: BodyFactory[] = [];

afterEach(() => {
  factories.splice(0).forEach((factory) => factory.dispose());
});

function makeFactory(): BodyFactory {
  const factory = new BodyFactory();
  factories.push(factory);
  return factory;
}

function body(kind: BodyKind): BodyRef {
  return {
    id: kind,
    name: kind,
    kind,
    radiusKm: 2,
    color: kind === 'star' ? undefined : '#336699',
  };
}

describe('BodyFactory', () => {
  it.each<BodyKind>([
    'planet',
    'moon',
    'star',
    'black-hole',
    'galaxy',
    'comet',
    'spacecraft',
    'probe',
  ])('builds a procedural %s visual', (kind) => {
    const visual = makeFactory().create(body(kind));

    expect(visual.name).toBe(`body:${kind}`);
    expect(visual.children.length).toBeGreaterThan(0);
    expect(visual.scale.x).toBe(2);
  });

  it('supports optional planetary rings and temperature-driven star color', () => {
    const factory = makeFactory();
    const planet = factory.create(body('planet'), { rings: true });
    const star = factory.create(body('star'), { temperatureKelvin: 10_000 });
    const rings = planet.getObjectByName('planet:rings') as THREE.Mesh;
    const starSurface = star.getObjectByName('star:surface') as THREE.Mesh<
      THREE.SphereGeometry,
      THREE.MeshBasicMaterial
    >;

    expect(rings).toBeInstanceOf(THREE.Mesh);
    expect(starSurface.material.color.getHexString()).toBe(
      temperatureToColor(10_000).getHexString(),
    );
  });

  it('points a comet tail away from the configured Sun direction', () => {
    const visual = makeFactory().create(body('comet'), {
      sunDirection: new THREE.Vector3(0, 1, 0),
    });
    const tailDirection = new THREE.Vector3(1, 0, 0).applyQuaternion(visual.quaternion);

    expect(tailDirection.dot(new THREE.Vector3(0, 1, 0))).toBeCloseTo(-1);
  });

  it('applies ghost opacity to cloned procedural planet shaders', () => {
    const planet = makeFactory().create(body('planet'));
    const surface = planet.getObjectByName('planet:surface') as THREE.Mesh<
      THREE.BufferGeometry,
      THREE.ShaderMaterial
    >;
    const ghostMaterial = surface.material.clone();

    setMaterialOpacity(ghostMaterial, 0.3);

    expect(ghostMaterial.transparent).toBe(true);
    expect(ghostMaterial.uniforms['opacity'].value).toBe(0.3);
    expect(surface.material.uniforms['opacity'].value).toBe(1);
    ghostMaterial.dispose();
  });

  it('shares geometry and cached materials between matching bodies', () => {
    const factory = makeFactory();
    const first = factory.create(body('planet')) as THREE.Group;
    const second = factory.create(body('planet')) as THREE.Group;
    const firstSurface = first.getObjectByName('planet:surface') as THREE.Mesh;
    const secondSurface = second.getObjectByName('planet:surface') as THREE.Mesh;

    expect(firstSurface.geometry).toBe(secondSurface.geometry);
    expect(firstSurface.material).toBe(secondSurface.material);
  });

  it('removes individual visuals without disposing shared resources', () => {
    const factory = makeFactory();
    const first = factory.create(body('planet'));
    const second = factory.create(body('planet'));
    const geometry = (first.children[0] as THREE.Mesh).geometry;
    const dispose = vi.spyOn(geometry, 'dispose');
    const parent = new THREE.Scene();
    parent.add(first, second);

    factory.disposeBody(first);

    expect(first.parent).toBeNull();
    expect(first.children).toHaveLength(0);
    expect(second.parent).toBe(parent);
    expect(dispose).not.toHaveBeenCalled();
  });

  it('disposes owned GPU resources once and rejects later creation', () => {
    const factory = makeFactory();
    const visual = factory.create(body('planet'));
    const geometry = (visual.children[0] as THREE.Mesh).geometry;
    const material = (visual.children[0] as THREE.Mesh).material as THREE.Material;
    const geometryDispose = vi.spyOn(geometry, 'dispose');
    const materialDispose = vi.spyOn(material, 'dispose');

    factory.dispose();
    factory.dispose();

    expect(geometryDispose).toHaveBeenCalledOnce();
    expect(materialDispose).toHaveBeenCalledOnce();
    expect(visual.children).toHaveLength(0);
    expect(() => factory.create(body('planet'))).toThrow(/disposed/);
  });

  it.each([Number.NaN, 0, -1])('rejects invalid star temperature %s', (temperatureKelvin) => {
    const factory = makeFactory();
    expect(() => factory.create(body('star'), { temperatureKelvin })).toThrow(RangeError);
  });
});
