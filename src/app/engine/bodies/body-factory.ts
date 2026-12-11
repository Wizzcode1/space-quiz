import * as THREE from 'three';
import type { BodyRef } from '../../core/questions/question.model';

// Neutral rocky tone: an unknown planet or moon must not look like Earth (blue) or Mars (red).
const DEFAULT_PLANET_COLOR = '#a39a8f';
const RINGED_PLANET_ID = /^saturn(?:$|-)/i;
const DEFAULT_STAR_TEMPERATURE_K = 5_778;
const UNIT_RADIUS = 1;
const SPHERE_SEGMENTS = 48;

export interface BodyFactoryOptions {
  readonly rings?: boolean;
  readonly sunDirection?: THREE.Vector3;
  readonly temperatureKelvin?: number;
}

type SharedGeometry =
  | THREE.SphereGeometry
  | THREE.RingGeometry
  | THREE.BoxGeometry
  | THREE.ConeGeometry
  | THREE.BufferGeometry;

export class BodyFactory {
  private readonly geometries = new Set<SharedGeometry>();
  private readonly materials = new Set<THREE.Material>();
  private readonly textures = new Set<THREE.Texture>();
  private readonly visuals = new Set<THREE.Object3D>();
  private readonly materialCache = new Map<string, THREE.Material>();
  private readonly sphereGeometry = this.trackGeometry(
    new THREE.SphereGeometry(UNIT_RADIUS, SPHERE_SEGMENTS, SPHERE_SEGMENTS),
  );
  private readonly ringGeometry = this.trackGeometry(new THREE.RingGeometry(1.25, 2.15, 72));
  private readonly probeGeometry = this.trackGeometry(new THREE.ConeGeometry(0.55, 1.6, 6));
  private readonly probeBodyGeometry = this.trackGeometry(new THREE.BoxGeometry(1, 0.32, 0.32));
  private readonly galaxyGeometry = this.createGalaxyGeometry();
  private readonly cometTailGeometry = this.createCometTailGeometry();
  private disposed = false;

  create(reference: Readonly<BodyRef>, options: BodyFactoryOptions = {}): THREE.Group {
    this.assertNotDisposed();
    this.assertReference(reference);

    const visual = new THREE.Group();
    visual.name = `body:${reference.id}`;
    visual.userData['bodyId'] = reference.id;
    visual.userData['bodyKind'] = reference.kind;

    switch (reference.kind) {
      case 'planet':
      case 'moon':
        this.populatePlanet(visual, reference, options);
        break;
      case 'star':
        this.populateStar(visual, reference, options);
        break;
      case 'black-hole':
        this.populateBlackHole(visual, reference);
        break;
      case 'galaxy':
        this.populateGalaxy(visual, reference);
        break;
      case 'comet':
        this.populateComet(visual, reference, options);
        break;
      case 'spacecraft':
      case 'probe':
        this.populateProbe(visual, reference);
        break;
    }

    const radius = reference.radiusKm ?? UNIT_RADIUS;
    visual.scale.setScalar(radius);
    this.visuals.add(visual);
    return visual;
  }

  createBody(reference: Readonly<BodyRef>, options: BodyFactoryOptions = {}): THREE.Group {
    return this.create(reference, options);
  }

  disposeBody(visual: THREE.Object3D): void {
    if (!this.visuals.delete(visual)) {
      return;
    }
    visual.removeFromParent();
    visual.clear();
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    for (const visual of this.visuals) {
      visual.removeFromParent();
      visual.clear();
    }
    this.visuals.clear();
    this.materials.forEach((material) => material.dispose());
    this.geometries.forEach((geometry) => geometry.dispose());
    this.textures.forEach((texture) => texture.dispose());
    this.materialCache.clear();
    this.materials.clear();
    this.geometries.clear();
    this.textures.clear();
  }

  private populatePlanet(
    visual: THREE.Group,
    reference: Readonly<BodyRef>,
    options: BodyFactoryOptions,
  ): void {
    const color = this.resolveColor(reference.color, DEFAULT_PLANET_COLOR);
    const planet = new THREE.Mesh(
      this.sphereGeometry,
      this.getShaderMaterial(
        `planet:${color.getHexString()}`,
        color,
        PLANET_VERTEX_SHADER,
        PLANET_FRAGMENT_SHADER,
      ),
    );
    planet.name = 'planet:surface';
    visual.add(planet);

    const showRings =
      options.rings ?? (reference.kind === 'planet' && RINGED_PLANET_ID.test(reference.id));
    if (showRings) {
      const rings = new THREE.Mesh(
        this.ringGeometry,
        this.getBasicMaterial('planet-rings', '#b7aa8d', {
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        }),
      );
      rings.name = 'planet:rings';
      rings.rotation.x = -Math.PI / 2.35;
      visual.add(rings);
    }
  }

  private populateStar(
    visual: THREE.Group,
    reference: Readonly<BodyRef>,
    options: BodyFactoryOptions,
  ): void {
    const temperatureKelvin = options.temperatureKelvin ?? DEFAULT_STAR_TEMPERATURE_K;
    this.assertTemperature(temperatureKelvin);
    const color =
      options.temperatureKelvin === undefined && reference.color !== undefined
        ? this.resolveColor(reference.color, '#fff4de')
        : temperatureToColor(temperatureKelvin);
    const star = new THREE.Mesh(
      this.sphereGeometry,
      this.getBasicMaterial(`star:${color.getHexString()}`, color),
    );
    star.name = 'star:surface';
    visual.add(star);

    const glow = new THREE.Sprite(this.getGlowMaterial(`star-glow:${color.getHexString()}`, color));
    glow.name = 'star:glow';
    glow.scale.setScalar(3.6);
    glow.renderOrder = -1;
    visual.add(glow);
  }

  private populateBlackHole(visual: THREE.Group, reference: Readonly<BodyRef>): void {
    const sphere = new THREE.Mesh(
      this.sphereGeometry,
      this.getBasicMaterial('black-hole:surface', '#000000'),
    );
    sphere.name = 'black-hole:event-horizon';

    const accretionDisk = new THREE.Mesh(
      this.ringGeometry,
      this.getBasicMaterial(
        `black-hole:disk:${reference.color ?? '#e9863a'}`,
        reference.color ?? '#e9863a',
        {
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.86,
          depthWrite: false,
        },
      ),
    );
    accretionDisk.name = 'black-hole:accretion-disk';
    accretionDisk.rotation.x = -Math.PI / 2.8;
    accretionDisk.scale.set(1.35, 1.35, 1.35);
    visual.add(accretionDisk, sphere);
  }

  private populateGalaxy(visual: THREE.Group, reference: Readonly<BodyRef>): void {
    const color = this.resolveColor(reference.color, '#c9b8ff');
    const galaxy = new THREE.Points(
      this.galaxyGeometry,
      this.getPointsMaterial(`galaxy:${color.getHexString()}`, color, 0.075),
    );
    galaxy.name = 'galaxy:spiral-cloud';
    visual.add(galaxy);
  }

  private populateComet(
    visual: THREE.Group,
    reference: Readonly<BodyRef>,
    options: BodyFactoryOptions,
  ): void {
    const nucleus = new THREE.Mesh(
      this.sphereGeometry,
      this.getBasicMaterial('comet:nucleus', reference.color ?? '#aeb7bd'),
    );
    nucleus.name = 'comet:nucleus';
    nucleus.scale.setScalar(0.24);

    const tail = new THREE.Points(
      this.cometTailGeometry,
      this.getPointsMaterial('comet:tail', '#80cfff', 0.055, true),
    );
    tail.name = 'comet:tail';
    tail.renderOrder = -1;
    visual.add(tail, nucleus);

    if (options.sunDirection !== undefined) {
      if (options.sunDirection.lengthSq() === 0) {
        throw new RangeError('Comet sunDirection must be non-zero');
      }
      visual.quaternion.setFromUnitVectors(
        new THREE.Vector3(1, 0, 0),
        options.sunDirection.clone().normalize().negate(),
      );
    }
  }

  private populateProbe(visual: THREE.Group, reference: Readonly<BodyRef>): void {
    const color = reference.color ?? '#d9e2ef';
    const body = new THREE.Mesh(
      this.probeBodyGeometry,
      this.getBasicMaterial(`probe:body:${color}`, color),
    );
    body.name = 'probe:body';

    const marker = new THREE.Mesh(
      this.probeGeometry,
      this.getBasicMaterial(`probe:marker:${color}`, color),
    );
    marker.name = 'probe:marker';
    marker.rotation.z = -Math.PI / 2;
    marker.position.x = 1.05;
    visual.add(body, marker);
  }

  private createGalaxyGeometry(): SharedGeometry {
    const pointCount = 1_800;
    const positions = new Float32Array(pointCount * 3);
    const random = mulberry32(0x51a1);

    for (let index = 0; index < pointCount; index++) {
      const branch = index % 3;
      const radius = Math.pow(random(), 0.72) * 1.8;
      const angle = radius * 5.6 + branch * ((Math.PI * 2) / 3) + (random() - 0.5) * 0.55;
      const jitter = (1 - radius / 2.2) * 0.2;
      positions.set(
        [
          Math.cos(angle) * radius + (random() - 0.5) * jitter,
          (random() - 0.5) * 0.12,
          Math.sin(angle) * radius + (random() - 0.5) * jitter,
        ],
        index * 3,
      );
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.computeBoundingSphere();
    return this.trackGeometry(geometry);
  }

  private createCometTailGeometry(): SharedGeometry {
    const particleCount = 420;
    const positions = new Float32Array(particleCount * 3);
    const random = mulberry32(0xc0e7);

    for (let index = 0; index < particleCount; index++) {
      const distance = Math.pow(random(), 0.8) * 4.5 + 0.18;
      const spread = 0.05 + distance * 0.13;
      positions.set([distance, (random() - 0.5) * spread, (random() - 0.5) * spread], index * 3);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.computeBoundingSphere();
    return this.trackGeometry(geometry);
  }

  private getShaderMaterial(
    key: string,
    color: THREE.Color,
    vertexShader: string,
    fragmentShader: string,
  ): THREE.ShaderMaterial {
    const cached = this.materialCache.get(key);
    if (cached instanceof THREE.ShaderMaterial) {
      return cached;
    }

    const material = this.trackMaterial(
      new THREE.ShaderMaterial({
        uniforms: { baseColor: { value: color.clone() }, opacity: { value: 1 } },
        vertexShader,
        fragmentShader,
      }),
    );
    this.materialCache.set(key, material);
    return material;
  }

  private getBasicMaterial(
    key: string,
    color: string | number | THREE.Color,
    options: THREE.MeshBasicMaterialParameters = {},
  ): THREE.MeshBasicMaterial {
    const cached = this.materialCache.get(key);
    if (cached instanceof THREE.MeshBasicMaterial) {
      return cached;
    }

    const material = this.trackMaterial(new THREE.MeshBasicMaterial({ ...options, color }));
    this.materialCache.set(key, material);
    return material;
  }

  private getPointsMaterial(
    key: string,
    color: string | number | THREE.Color,
    size: number,
    transparent = false,
  ): THREE.PointsMaterial {
    const cached = this.materialCache.get(key);
    if (cached instanceof THREE.PointsMaterial) {
      return cached;
    }

    const material = this.trackMaterial(
      new THREE.PointsMaterial({
        color,
        size,
        sizeAttenuation: true,
        transparent,
        opacity: transparent ? 0.72 : 0.95,
        depthWrite: false,
        blending: transparent ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    );
    this.materialCache.set(key, material);
    return material;
  }

  private getGlowMaterial(key: string, color: THREE.Color): THREE.SpriteMaterial {
    const cached = this.materialCache.get(key);
    if (cached instanceof THREE.SpriteMaterial) {
      return cached;
    }

    const textureSize = 64;
    const data = new Uint8Array(textureSize * textureSize * 4);
    for (let y = 0; y < textureSize; y++) {
      for (let x = 0; x < textureSize; x++) {
        const dx = x / (textureSize - 1) - 0.5;
        const dy = y / (textureSize - 1) - 0.5;
        const distance = Math.sqrt(dx * dx + dy * dy) * 2;
        const alpha = Math.max(0, 1 - distance);
        const offset = (y * textureSize + x) * 4;
        data[offset] = 255;
        data[offset + 1] = 255;
        data[offset + 2] = 255;
        data[offset + 3] = Math.round(alpha * alpha * 210);
      }
    }
    const glowTexture = new THREE.DataTexture(data, textureSize, textureSize, THREE.RGBAFormat);
    glowTexture.needsUpdate = true;
    this.textures.add(glowTexture);

    const material = this.trackMaterial(
      new THREE.SpriteMaterial({
        color,
        map: glowTexture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.materialCache.set(key, material);
    return material;
  }

  private resolveColor(color: string | undefined, fallback: string): THREE.Color {
    return new THREE.Color(color ?? fallback);
  }

  private trackGeometry<T extends SharedGeometry>(geometry: T): T {
    this.geometries.add(geometry);
    return geometry;
  }

  private trackMaterial<T extends THREE.Material>(material: T): T {
    this.materials.add(material);
    return material;
  }

  private assertReference(reference: Readonly<BodyRef>): void {
    if (
      reference.radiusKm !== undefined &&
      (!Number.isFinite(reference.radiusKm) || reference.radiusKm <= 0)
    ) {
      throw new RangeError(`Body "${reference.id}" radiusKm must be a positive finite number`);
    }
  }

  private assertTemperature(temperatureKelvin: number): void {
    if (!Number.isFinite(temperatureKelvin) || temperatureKelvin <= 0) {
      throw new RangeError('Star temperatureKelvin must be a positive finite number');
    }
  }

  private assertNotDisposed(): void {
    if (this.disposed) {
      throw new Error('Cannot create a body with a disposed BodyFactory');
    }
  }
}

/** Opacity for built-in materials and for BodyFactory shaders, which read it from a uniform. */
export function setMaterialOpacity(material: THREE.Material, opacity: number): void {
  material.transparent = true;
  material.opacity = opacity;
  if (material instanceof THREE.ShaderMaterial) {
    const uniform = material.uniforms['opacity'] as THREE.IUniform<number> | undefined;
    if (uniform !== undefined) {
      uniform.value = opacity;
    }
  }
}

export function temperatureToColor(temperatureKelvin: number): THREE.Color {
  if (!Number.isFinite(temperatureKelvin) || temperatureKelvin <= 0) {
    throw new RangeError('Temperature must be a positive finite number');
  }

  const temperature = THREE.MathUtils.clamp(temperatureKelvin, 1_000, 40_000) / 100;
  const red =
    temperature <= 66 ? 255 : 329.698_727_446 * Math.pow(temperature - 60, -0.133_204_759_2);
  const green =
    temperature <= 66
      ? 99.470_802_586_1 * Math.log(temperature) - 161.119_568_166_1
      : 288.122_169_528_3 * Math.pow(temperature - 60, -0.075_514_849_2);
  const blue =
    temperature >= 66
      ? 255
      : temperature <= 19
        ? 0
        : 138.517_731_223_1 * Math.log(temperature - 10) - 305.044_792_730_7;

  return new THREE.Color().setRGB(
    THREE.MathUtils.clamp(red, 0, 255) / 255,
    THREE.MathUtils.clamp(green, 0, 255) / 255,
    THREE.MathUtils.clamp(blue, 0, 255) / 255,
    THREE.SRGBColorSpace,
  );
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const PLANET_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vNormal = normalMatrix * normal;
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PLANET_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 baseColor;
  uniform float opacity;
  varying vec3 vNormal;
  varying vec3 vPosition;

  float hash(vec3 point) {
    point = fract(point * 0.3183099 + vec3(0.1, 0.2, 0.3));
    point *= 17.0;
    return fract(point.x * point.y * point.z * (point.x + point.y + point.z));
  }

  float noise(vec3 point) {
    vec3 cell = floor(point);
    vec3 blend = fract(point);
    blend = blend * blend * (3.0 - 2.0 * blend);
    return mix(
      mix(mix(hash(cell), hash(cell + vec3(1.0, 0.0, 0.0)), blend.x),
          mix(hash(cell + vec3(0.0, 1.0, 0.0)), hash(cell + vec3(1.0, 1.0, 0.0)), blend.x), blend.y),
      mix(mix(hash(cell + vec3(0.0, 0.0, 1.0)), hash(cell + vec3(1.0, 0.0, 1.0)), blend.x),
          mix(hash(cell + vec3(0.0, 1.0, 1.0)), hash(cell + vec3(1.0, 1.0, 1.0)), blend.x), blend.y),
      blend.z
    );
  }

  void main() {
    float broad = noise(vPosition * 3.2);
    float detail = noise(vPosition * 11.0);
    float terrain = broad * 0.68 + detail * 0.32;
    float latitudeGradient = smoothstep(-0.9, 0.9, vPosition.y);
    float lighting = 0.34 + 0.66 * max(dot(normalize(vNormal), normalize(vec3(-0.5, 0.7, 1.0))), 0.0);
    vec3 color = baseColor * mix(0.58, 1.22, terrain);
    color *= mix(0.82, 1.06, latitudeGradient) * lighting;
    gl_FragColor = vec4(color, opacity);
  }
`;
