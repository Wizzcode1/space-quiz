import * as THREE from 'three';
import { easeInOutCubic, easeOutCubic } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject, stringParam } from './preset-utils';

const LENSING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LENSING_FRAGMENT_SHADER = /* glsl */ `
  uniform float uLensStrength;
  uniform vec2 uSourceOffset;
  uniform float uRingGlow;
  uniform float uTime;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float starField(vec2 p) {
    vec2 cell = floor(p * 18.0);
    vec2 local = fract(p * 18.0) - 0.5;
    float rnd = hash21(cell);
    if (rnd < 0.86) {
      return 0.0;
    }
    vec2 jitter = vec2(hash21(cell + 7.1), hash21(cell + 13.7)) - 0.5;
    float d = length(local - jitter * 0.55);
    return smoothstep(0.16, 0.01, d) * (0.45 + 0.55 * rnd);
  }

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = max(length(centered), 0.001);

    // Einstein lens equation: beta = theta - (theta_E^2 / |theta|^2) * theta
    float einsteinRadiusSq = uLensStrength * 0.16;
    vec2 deflection = (einsteinRadiusSq / (r * r + 0.004)) * centered;
    vec2 beta = centered - deflection;

    // Background distant galaxy at uSourceOffset
    vec2 galaxyDelta = beta - uSourceOffset;
    float galaxyDist = length(vec2(galaxyDelta.x * 1.15, galaxyDelta.y * 1.6));
    float galaxyCore = exp(-galaxyDist * galaxyDist * 42.0);
    float galaxyHalo = exp(-galaxyDist * 5.5) * 0.55;

    // Background stars warped by the gravitational lens
    float stars = starField(beta * 1.35 + vec2(0.15, -0.08));

    // Subtle Einstein ring accent glow around r ~= sqrt(einsteinRadiusSq)
    float einsteinR = sqrt(max(einsteinRadiusSq, 0.0001));
    float ringBand = exp(-pow((r - einsteinR) * 14.0, 2.0)) * uRingGlow;

    vec3 bg = vec3(0.015, 0.025, 0.06);
    vec3 starColor = vec3(0.75, 0.86, 1.0) * stars;
    vec3 galaxyColor =
      vec3(0.45, 0.78, 1.0) * galaxyHalo +
      vec3(0.95, 0.97, 1.0) * galaxyCore;
    vec3 ringColor = vec3(0.55, 0.82, 1.0) * ringBand * (0.85 + 0.15 * sin(uTime * 3.0));

    // Soft central darkening where foreground cluster sits
    float centerMask = smoothstep(0.08, 0.22, r);
    vec3 color = bg + (starColor + galaxyColor) * centerMask + ringColor;

    // Circular vignette for seamless blend into the 3D starfield
    float alpha = 1.0 - smoothstep(0.78, 1.0, r);
    gl_FragColor = vec4(color, alpha);
  }
`;

interface LensingUniforms {
  readonly [uniform: string]: THREE.IUniform<unknown>;
  readonly uLensStrength: THREE.IUniform<number>;
  readonly uSourceOffset: THREE.IUniform<THREE.Vector2>;
  readonly uRingGlow: THREE.IUniform<number>;
  readonly uTime: THREE.IUniform<number>;
}

class LensingPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly backdrop: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly uniforms: LensingUniforms;
  private readonly lensCluster = new THREE.Group();
  private readonly einsteinRing: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:lensing';
    this.lensCluster.name = 'lensing:cluster';

    this.uniforms = {
      uLensStrength: { value: 0.15 },
      uSourceOffset: { value: new THREE.Vector2(0.55, 0.12) },
      uRingGlow: { value: 0 },
      uTime: { value: 0 },
    };

    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14, 1, 1),
      new THREE.ShaderMaterial({
        vertexShader: LENSING_VERTEX_SHADER,
        fragmentShader: LENSING_FRAGMENT_SHADER,
        uniforms: this.uniforms,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.backdrop.name = 'lensing:distortion-plane';
    this.backdrop.position.z = -1.5;

    const clusterCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 28, 20),
      new THREE.MeshBasicMaterial({
        color: 0xffd58a,
        transparent: true,
        opacity: 0.92,
      }),
    );
    clusterCore.name = 'lensing:cluster-core';

    const clusterHalo = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 24, 18),
      new THREE.MeshBasicMaterial({
        color: 0xffb35c,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    clusterHalo.name = 'lensing:cluster-halo';

    const satelliteOffsets: readonly (readonly [number, number, number])[] = [
      [-0.65, 0.32, 0.1],
      [0.58, -0.28, -0.1],
      [0.24, 0.56, 0.15],
      [-0.38, -0.48, -0.05],
    ];
    satelliteOffsets.forEach(([x, y, z], index) => {
      const galaxy = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 16, 12),
        new THREE.MeshBasicMaterial({
          color: 0xffe4b3,
          transparent: true,
          opacity: 0.8,
        }),
      );
      galaxy.name = `lensing:cluster-member:${index}`;
      galaxy.position.set(x, y, z);
      this.lensCluster.add(galaxy);
    });
    this.lensCluster.add(clusterHalo, clusterCore);

    this.einsteinRing = new THREE.Mesh(
      new THREE.RingGeometry(2.45, 2.72, 96),
      new THREE.MeshBasicMaterial({
        color: 0x89ceff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.einsteinRing.name = 'lensing:einstein-ring';
    this.einsteinRing.position.z = -0.6;

    this.root.add(this.backdrop, this.einsteinRing, this.lensCluster);
  }

  build(params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Lensing preset is already built');
    }
    this.built = true;
    if (stringParam(params, ['lens'], 'cluster') === 'black-hole') {
      this.applyBlackHoleLens();
    }
    this.context.scene.add(this.root);
    this.context.camera.position.set(0, 0, 14);
    this.context.camera.lookAt(0, 0, 0);
    this.context.camera.near = 0.1;
    this.context.camera.far = 60;
    this.context.camera.updateProjectionMatrix();
    this.setSetupState(0);
  }

  async playSetup(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      3.4,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.stopTensionLoop = this.context.timeline.loop(2.6, (progress) => {
      const wave = Math.sin(progress * Math.PI * 2);
      this.uniforms.uTime.value = progress * Math.PI * 2;
      this.uniforms.uLensStrength.value = 0.42 + wave * 0.04;
      this.lensCluster.scale.setScalar(1 + wave * 0.025);
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      3.0,
      (progress) => this.setOutcomeState(progress),
      easeOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.setFinalState();
  }

  skip(): void {
    if (this.disposed) {
      return;
    }
    ++this.playbackVersion;
    this.stopTension();
    this.context.timeline.skip();
    this.setFinalState();
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    ++this.playbackVersion;
    this.stopTension();
    disposeObject(this.root);
  }

  private setSetupState(progress: number): void {
    this.uniforms.uSourceOffset.value.set(0.62 - progress * 0.34, 0.18 - progress * 0.1);
    this.uniforms.uLensStrength.value = 0.12 + progress * 0.3;
    this.uniforms.uRingGlow.value = progress * 0.14;
    this.uniforms.uTime.value = progress * 2.0;
    this.lensCluster.scale.setScalar(0.92 + progress * 0.08);
    this.einsteinRing.material.opacity = progress * 0.1;
    this.einsteinRing.scale.setScalar(0.85 + progress * 0.08);
  }

  private setOutcomeState(progress: number): void {
    this.uniforms.uSourceOffset.value.set(0.28 * (1 - progress), 0.08 * (1 - progress));
    this.uniforms.uLensStrength.value = 0.42 + progress * 0.68;
    this.uniforms.uRingGlow.value = 0.14 + progress * 0.78;
    this.uniforms.uTime.value = 2.0 + progress * 4.0;
    this.lensCluster.scale.setScalar(1 + progress * 0.05);
    this.einsteinRing.material.opacity = 0.1 + progress * 0.65;
    this.einsteinRing.scale.setScalar(0.93 + progress * 0.15);
  }

  private setFinalState(): void {
    this.setOutcomeState(1);
  }

  /** A lone stellar black hole: no glowing cluster members, just a dark compact lens. */
  private applyBlackHoleLens(): void {
    this.lensCluster.children.forEach((child) => {
      child.visible = child.name === 'lensing:cluster-core';
    });
    const core = this.lensCluster.getObjectByName('lensing:cluster-core');
    if (core instanceof THREE.Mesh && core.material instanceof THREE.MeshBasicMaterial) {
      core.material.color.setHex(0x05070e);
      core.material.opacity = 1;
      core.scale.setScalar(0.45);
    }
  }

  private stopTension(): void {
    this.stopTensionLoop?.();
    this.stopTensionLoop = null;
  }

  private isPlaybackCurrent(version: number): boolean {
    return !this.disposed && version === this.playbackVersion;
  }

  private assertBuilt(): void {
    this.assertActive();
    if (!this.built) {
      throw new Error('Lensing preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed lensing preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new LensingPreset(context);

export default createScenarioPreset;
