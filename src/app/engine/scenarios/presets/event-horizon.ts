import * as THREE from 'three';
import { easeInOutCubic, linear } from '../../anim/timeline';
import type {
  ScenarioContext,
  ScenarioParams,
  ScenarioPreset,
  ScenarioPresetFactory,
} from '../scenario.interface';
import { disposeObject } from './preset-utils';

const HORIZON_RADIUS = 1.65;
const START_DISTANCE = 6.2;
const PAUSE_DISTANCE = 3.1;
const FROZEN_MARGIN = 0.24;

class EventHorizonPreset implements ScenarioPreset {
  private readonly root = new THREE.Group();
  private readonly blackHole: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly photonRing: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly accretionDisk: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  private readonly infallingObject: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly objectHalo: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly pathLine: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private readonly startColor = new THREE.Color(0x9ee6ff);
  private readonly redshiftedColor = new THREE.Color(0x8c120b);
  private readonly workingColor = new THREE.Color();
  private playbackVersion = 0;
  private stopTensionLoop: (() => void) | null = null;
  private disposed = false;
  private built = false;

  constructor(private readonly context: ScenarioContext) {
    this.root.name = 'scenario:event-horizon';
    this.root.userData['horizonRadius'] = HORIZON_RADIUS;

    this.blackHole = new THREE.Mesh(
      new THREE.SphereGeometry(HORIZON_RADIUS, 40, 28),
      new THREE.MeshBasicMaterial({ color: 0x010207 }),
    );
    this.blackHole.name = 'event-horizon:black-hole';

    this.photonRing = new THREE.Mesh(
      new THREE.RingGeometry(HORIZON_RADIUS * 1.02, HORIZON_RADIUS * 1.14, 72),
      new THREE.MeshBasicMaterial({
        color: 0xffb86b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.photonRing.name = 'event-horizon:photon-ring';

    this.accretionDisk = new THREE.Mesh(
      new THREE.RingGeometry(HORIZON_RADIUS * 1.25, HORIZON_RADIUS * 2.45, 72),
      new THREE.MeshBasicMaterial({
        color: 0xd96b27,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
    );
    this.accretionDisk.name = 'event-horizon:accretion-disk';
    this.accretionDisk.rotation.x = Math.PI / 2.45;

    this.infallingObject = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 24, 18),
      new THREE.MeshBasicMaterial({
        color: this.startColor.clone(),
        transparent: true,
        opacity: 1,
      }),
    );
    this.infallingObject.name = 'event-horizon:infalling-object';

    this.objectHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 20, 14),
      new THREE.MeshBasicMaterial({
        color: this.startColor.clone(),
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.objectHalo.name = 'event-horizon:object-halo';
    this.infallingObject.add(this.objectHalo);

    const pathPoints = [
      new THREE.Vector3(START_DISTANCE, 0, 0),
      new THREE.Vector3(HORIZON_RADIUS + FROZEN_MARGIN, 0, 0),
    ];
    this.pathLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pathPoints),
      new THREE.LineBasicMaterial({
        color: 0x5c7299,
        transparent: true,
        opacity: 0.35,
      }),
    );
    this.pathLine.name = 'event-horizon:infall-path';

    this.root.add(
      this.accretionDisk,
      this.photonRing,
      this.blackHole,
      this.pathLine,
      this.infallingObject,
    );
  }

  build(_params: ScenarioParams): void {
    this.assertActive();
    if (this.built) {
      throw new Error('Event horizon preset is already built');
    }
    this.built = true;
    this.context.scene.add(this.root);
    this.context.camera.position.set(1.2, 1.4, 12.5);
    this.context.camera.lookAt(1.0, 0, 0);
    this.context.camera.near = 0.1;
    this.context.camera.far = 70;
    this.context.camera.updateProjectionMatrix();
    this.setSetupState(0);
  }

  async playSetup(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    await this.context.timeline.tween(
      3.0,
      (progress) => this.setSetupState(progress),
      easeInOutCubic,
    );
    if (!this.isPlaybackCurrent(version)) {
      return;
    }
    this.stopTensionLoop = this.context.timeline.loop(2.2, (progress) => {
      const pulse = Math.sin(progress * Math.PI * 2);
      this.infallingObject.position.x = PAUSE_DISTANCE + pulse * 0.08;
      this.photonRing.scale.setScalar(1 + pulse * 0.025);
    });
  }

  async playOutcome(): Promise<void> {
    this.assertBuilt();
    const version = ++this.playbackVersion;
    this.stopTension();
    // Linear timeline progress with exponential decay produces asymptotic deceleration near horizon
    await this.context.timeline.tween(
      3.6,
      (progress) => this.setOutcomeState(progress),
      linear,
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
    const distance = START_DISTANCE - (START_DISTANCE - PAUSE_DISTANCE) * progress;
    this.infallingObject.position.set(distance, 0, 0);
    this.infallingObject.scale.set(1, 1, 1);
    this.applyRedshift(progress * 0.18, 1 - progress * 0.08);
    this.accretionDisk.rotation.z = progress * Math.PI * 0.6;
  }

  private setOutcomeState(progress: number): void {
    const decay = Math.exp(-progress * 4.5);
    const span = PAUSE_DISTANCE - (HORIZON_RADIUS + FROZEN_MARGIN);
    const distance = HORIZON_RADIUS + FROZEN_MARGIN + span * decay;

    this.infallingObject.position.set(distance, 0, 0);
    // Slight radial flattening near horizon as seen by a distant observer
    this.infallingObject.scale.set(1 - progress * 0.28, 1 + progress * 0.08, 1);

    const redshift = 0.18 + (1 - decay) * 0.82;
    const opacity = Math.max(0.2, 0.92 - progress * 0.72);
    this.applyRedshift(redshift, opacity);
    this.accretionDisk.rotation.z = Math.PI * 0.6 + progress * Math.PI * 0.9;
  }

  private applyRedshift(amount: number, opacity: number): void {
    const clamped = Math.min(1, Math.max(0, amount));
    this.workingColor.copy(this.startColor).lerp(this.redshiftedColor, clamped);
    this.infallingObject.material.color.copy(this.workingColor);
    this.infallingObject.material.opacity = opacity;
    this.objectHalo.material.color.copy(this.workingColor);
    this.objectHalo.material.opacity = opacity * 0.35;
    this.root.userData['redshift'] = clamped;
  }

  private setFinalState(): void {
    this.setOutcomeState(1);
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
      throw new Error('Event horizon preset must be built before playback');
    }
  }

  private assertActive(): void {
    if (this.disposed) {
      throw new Error('Cannot use a disposed event horizon preset');
    }
  }
}

export const createScenarioPreset: ScenarioPresetFactory = (context) =>
  new EventHorizonPreset(context);

export default createScenarioPreset;
