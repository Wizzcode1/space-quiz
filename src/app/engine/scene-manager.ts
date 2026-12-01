import * as THREE from 'three';
import { cappedPixelRatio, FrameBudgetGovernor, MAX_PIXEL_RATIO } from './render-budget';

export type FrameCallback = (deltaSeconds: number) => void;
export type RendererFactory = (
  parameters: THREE.WebGLRendererParameters & { canvas: HTMLCanvasElement },
) => THREE.WebGLRenderer;

const createWebGLRenderer: RendererFactory = (parameters) => new THREE.WebGLRenderer(parameters);

const STAR_COUNT = 1500;
const STAR_FIELD_RADIUS = 5_000_000;
const STAR_FIELD_FAR_FRACTION = 0.9;
const CAMERA_NEAR = 1;
const CAMERA_FAR = 20_000_000;
const MAX_DELTA_SECONDS = 0.1;
const CAMERA_Z = 1000;

export class SceneManager {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;

  private readonly resizeObserver: ResizeObserver;
  private readonly clock = new THREE.Clock(false);
  private readonly frameCallbacks = new Set<FrameCallback>();
  private readonly starGeometry: THREE.BufferGeometry;
  private readonly starMaterial: THREE.PointsMaterial;
  private readonly stars: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  private readonly lights: THREE.Light[];
  private readonly frameBudget: FrameBudgetGovernor;
  private animationFrameId: number | null = null;
  /** Caller intent (`start()`/`stop()`); the loop itself may additionally be suspended while the page is hidden. */
  private running = false;
  private disposed = false;
  private idleMode = false;
  private idleMotionEnabled = true;
  private idleElapsedSeconds = 0;
  private motionPreference: MediaQueryList | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    createRenderer: RendererFactory = createWebGLRenderer,
  ) {
    const pixelRatio = cappedPixelRatio(window.devicePixelRatio);
    this.renderer = createRenderer({
      canvas,
      // MSAA on top of a dense (≥ 2×) framebuffer costs mobile GPUs a lot of fill-rate for little visual gain.
      antialias: pixelRatio < MAX_PIXEL_RATIO,
      alpha: false,
    });
    this.frameBudget = new FrameBudgetGovernor(pixelRatio);
    this.renderer.setPixelRatio(this.frameBudget.pixelRatio);
    this.renderer.setClearColor(0x05070e, 1);

    this.camera = new THREE.PerspectiveCamera(45, 1, CAMERA_NEAR, CAMERA_FAR);
    this.camera.position.set(0, 0, CAMERA_Z);

    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(-1, 0.6, 1);
    this.lights = [ambient, sun];
    this.scene.add(ambient, sun);

    this.starGeometry = this.createStarGeometry();
    this.starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 2,
      sizeAttenuation: false,
      depthWrite: false,
      depthTest: false,
    });
    this.stars = new THREE.Points(this.starGeometry, this.starMaterial);
    this.stars.name = 'scene:stars';
    this.stars.renderOrder = -1;
    this.stars.frustumCulled = false;
    this.scene.add(this.stars);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.canvas);
    this.resize();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    }
  }

  /** Whether frames are currently being rendered (false while stopped or while the page is hidden). */
  get rendering(): boolean {
    return this.animationFrameId !== null;
  }

  start(): void {
    if (this.disposed || this.running) {
      return;
    }
    this.running = true;
    this.resumeLoop();
  }

  stop(): void {
    this.running = false;
    this.suspendLoop();
  }

  onFrame(callback: FrameCallback): () => void {
    this.frameCallbacks.add(callback);
    return () => this.frameCallbacks.delete(callback);
  }

  setIdleMode(enabled: boolean): void {
    this.idleMode = enabled;
    this.idleElapsedSeconds = 0;

    if (enabled && this.motionPreference === null && typeof window.matchMedia === 'function') {
      this.motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.motionPreference.addEventListener('change', this.onMotionPreferenceChange);
    }
    if (!enabled && this.motionPreference !== null) {
      this.motionPreference.removeEventListener('change', this.onMotionPreferenceChange);
      this.motionPreference = null;
    }

    this.idleMotionEnabled = this.motionPreference?.matches !== true;
    if (!enabled || !this.idleMotionEnabled) {
      this.camera.position.set(0, 0, CAMERA_Z);
      this.camera.lookAt(0, 0, 0);
    }
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.stop();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }
    this.resizeObserver.disconnect();
    this.frameCallbacks.clear();
    this.setIdleMode(false);

    // Safety net for anything a mode left in the scene: geometries, materials and their textures.
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((object) => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.Points ||
        object instanceof THREE.Line ||
        object instanceof THREE.Sprite
      ) {
        geometries.add(object.geometry);
        const objectMaterials: THREE.Material[] = Array.isArray(object.material)
          ? object.material
          : [object.material];
        objectMaterials.forEach((material) => materials.add(material));
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => {
      materialTextures(material).forEach((texture) => texture.dispose());
      material.dispose();
    });
    this.starGeometry.dispose();
    this.starMaterial.dispose();
    this.lights.forEach((light) => light.dispose());
    this.scene.clear();
    this.renderer.dispose();
    // dispose() keeps the GL context alive; release it so remounted canvases don't hit the browser limit.
    this.renderer.forceContextLoss();
  }

  private resumeLoop(): void {
    if (this.disposed || !this.running || this.animationFrameId !== null || isPageHidden()) {
      return;
    }
    // A fresh clock keeps the first resumed frame from jumping by the time spent hidden.
    this.clock.start();
    this.frameBudget.reset();
    this.animationFrameId = requestAnimationFrame(this.tick);
  }

  private suspendLoop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.clock.stop();
  }

  private readonly onVisibilityChange = (): void => {
    if (isPageHidden()) {
      this.suspendLoop();
      return;
    }
    this.syncPixelRatio();
    this.resumeLoop();
  };

  private syncPixelRatio(): void {
    const pixelRatio = this.frameBudget.setCeiling(window.devicePixelRatio);
    if (this.renderer.getPixelRatio() !== pixelRatio) {
      this.renderer.setPixelRatio(pixelRatio);
    }
  }

  private readonly tick = (): void => {
    this.animationFrameId = requestAnimationFrame(this.tick);
    const rawDelta = this.clock.getDelta();
    const degradedPixelRatio = this.frameBudget.sample(rawDelta);
    if (degradedPixelRatio !== null) {
      this.renderer.setPixelRatio(degradedPixelRatio);
    }
    const delta = Math.min(rawDelta, MAX_DELTA_SECONDS);
    this.updateIdleCamera(delta);
    this.frameCallbacks.forEach((callback) => callback(delta));
    this.updateStarField();
    this.renderer.render(this.scene, this.camera);
  };

  /** Keeps the star sky centred on the camera and inside its far plane, whatever scale a mode uses. */
  private updateStarField(): void {
    this.stars.position.copy(this.camera.position);
    const farLimit = (this.camera.far * STAR_FIELD_FAR_FRACTION) / STAR_FIELD_RADIUS;
    this.stars.scale.setScalar(Math.min(1, farLimit));
  }

  private readonly onMotionPreferenceChange = (event: MediaQueryListEvent): void => {
    this.idleMotionEnabled = !event.matches;
    if (!this.idleMotionEnabled) {
      this.camera.position.set(0, 0, CAMERA_Z);
      this.camera.lookAt(0, 0, 0);
    }
  };

  private updateIdleCamera(deltaSeconds: number): void {
    if (!this.idleMode || !this.idleMotionEnabled) {
      return;
    }
    this.idleElapsedSeconds += deltaSeconds;
    this.camera.position.x = Math.sin(this.idleElapsedSeconds * 0.05) * 50;
    this.camera.position.y = Math.sin(this.idleElapsedSeconds * 0.03) * 25;
    this.camera.lookAt(0, 0, 0);
  }

  private resize(): void {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (width === 0 || height === 0) {
      return;
    }
    // Browser zoom / moving to another screen changes the DPR together with the CSS size.
    this.syncPixelRatio();
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private createStarGeometry(): THREE.BufferGeometry {
    const positions = new Float32Array(STAR_COUNT * 3);
    const direction = new THREE.Vector3();
    for (let i = 0; i < STAR_COUNT; i++) {
      direction
        .set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1)
        .normalize()
        .multiplyScalar(STAR_FIELD_RADIUS * (0.8 + Math.random() * 0.2));
      positions.set([direction.x, direction.y, direction.z], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }
}

function isPageHidden(): boolean {
  return typeof document !== 'undefined' && document.visibilityState === 'hidden';
}

function materialTextures(material: THREE.Material): THREE.Texture[] {
  const textures = new Set<THREE.Texture>();
  const collect = (value: unknown): void => {
    if (value instanceof THREE.Texture) {
      textures.add(value);
    }
  };
  Object.values(material).forEach(collect);
  if (material instanceof THREE.ShaderMaterial) {
    Object.values(material.uniforms).forEach((uniform) => collect(uniform.value));
  }
  return [...textures];
}
