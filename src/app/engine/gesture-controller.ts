const DAMPING_RATE = 12;
const PINCH_SENSITIVITY = 0.2;
const WHEEL_SENSITIVITY = 0.001;
const MAX_DELTA_SECONDS = 0.1;
const SETTLE_EPSILON = 0.0001;

interface PointerPosition {
  x: number;
  y: number;
}

export class GestureController {
  private readonly pointers = new Map<number, PointerPosition>();
  private readonly originalTouchAction: string;
  private currentNormalized: number;
  private targetNormalized: number;
  private previousFrameTime: number | null = null;
  private animationFrameId: number | null = null;
  private disposed = false;

  constructor(
    private readonly element: HTMLElement,
    initialNormalized: number,
    private readonly onChange: (normalized: number) => void,
  ) {
    this.assertNormalized(initialNormalized);
    this.currentNormalized = this.clamp(initialNormalized);
    this.targetNormalized = this.currentNormalized;
    this.originalTouchAction = element.style.touchAction;
    element.style.touchAction = 'none';

    element.addEventListener('pointerdown', this.onPointerDown);
    element.addEventListener('pointermove', this.onPointerMove);
    element.addEventListener('pointerup', this.onPointerEnd);
    element.addEventListener('pointercancel', this.onPointerEnd);
    element.addEventListener('lostpointercapture', this.onPointerEnd);
    element.addEventListener('wheel', this.onWheel, { passive: false });
  }

  get normalizedValue(): number {
    return this.currentNormalized;
  }

  setNormalizedValue(value: number): void {
    this.assertNormalized(value);
    const normalized = this.clamp(value);
    if (normalized === this.currentNormalized) {
      return;
    }

    this.currentNormalized = normalized;
    this.targetNormalized = this.currentNormalized;
    this.previousFrameTime = null;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.element.removeEventListener('pointerdown', this.onPointerDown);
    this.element.removeEventListener('pointermove', this.onPointerMove);
    this.element.removeEventListener('pointerup', this.onPointerEnd);
    this.element.removeEventListener('pointercancel', this.onPointerEnd);
    this.element.removeEventListener('lostpointercapture', this.onPointerEnd);
    this.element.removeEventListener('wheel', this.onWheel);
    this.element.style.touchAction = this.originalTouchAction;

    for (const pointerId of this.pointers.keys()) {
      if (this.element.hasPointerCapture(pointerId)) {
        this.element.releasePointerCapture(pointerId);
      }
    }
    this.pointers.clear();

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (
      this.disposed ||
      this.pointers.size >= 2 ||
      (event.pointerType === 'mouse' && event.button !== 0)
    ) {
      return;
    }
    event.preventDefault();
    this.element.setPointerCapture(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    const previous = this.pointers.get(event.pointerId);
    if (this.disposed || previous === undefined) {
      return;
    }
    event.preventDefault();

    const next = { x: event.clientX, y: event.clientY };
    if (this.pointers.size === 1) {
      const width = this.element.clientWidth;
      if (width > 0) {
        this.adjustTarget((next.x - previous.x) / width);
      }
    } else if (this.pointers.size === 2) {
      const other = [...this.pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
      if (other !== undefined) {
        const previousDistance = this.distance(previous, other);
        const nextDistance = this.distance(next, other);
        if (previousDistance > 0 && nextDistance > 0) {
          this.adjustTarget(Math.log2(nextDistance / previousDistance) * PINCH_SENSITIVITY);
        }
      }
    }

    this.pointers.set(event.pointerId, next);
  };

  private readonly onPointerEnd = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId);
  };

  private readonly onWheel = (event: WheelEvent): void => {
    if (this.disposed) {
      return;
    }
    event.preventDefault();
    const deltaY =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? event.deltaY * 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? event.deltaY * this.element.clientHeight
          : event.deltaY;
    this.adjustTarget(-deltaY * WHEEL_SENSITIVITY);
  };

  private readonly animate = (timestamp: number): void => {
    this.animationFrameId = null;
    if (this.disposed) {
      return;
    }

    const deltaSeconds =
      this.previousFrameTime === null
        ? 1 / 60
        : Math.min((timestamp - this.previousFrameTime) / 1000, MAX_DELTA_SECONDS);
    this.previousFrameTime = timestamp;

    const remaining = this.targetNormalized - this.currentNormalized;
    if (Math.abs(remaining) <= SETTLE_EPSILON) {
      this.currentNormalized = this.targetNormalized;
      this.previousFrameTime = null;
      if (remaining !== 0) {
        this.onChange(this.currentNormalized);
      }
      return;
    }

    this.currentNormalized += remaining * (1 - Math.exp(-DAMPING_RATE * deltaSeconds));
    this.onChange(this.currentNormalized);
    this.animationFrameId = requestAnimationFrame(this.animate);
  };

  private adjustTarget(delta: number): void {
    this.targetNormalized = this.clamp(this.targetNormalized + delta);
    if (this.animationFrameId === null && this.targetNormalized !== this.currentNormalized) {
      this.previousFrameTime = null;
      this.animationFrameId = requestAnimationFrame(this.animate);
    }
  }

  private distance(first: PointerPosition, second: PointerPosition): number {
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  private clamp(value: number): number {
    return Math.min(1, Math.max(0, value));
  }

  private assertNormalized(value: number): void {
    if (!Number.isFinite(value)) {
      throw new RangeError('normalized value must be finite');
    }
  }
}
