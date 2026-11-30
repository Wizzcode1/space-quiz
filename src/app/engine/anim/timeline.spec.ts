import { describe, expect, it, vi } from 'vitest';
import { easeInOutCubic, Timeline } from './timeline';

describe('Timeline', () => {
  it('tweens values using easing and resolves at the end', async () => {
    const timeline = new Timeline({ reducedMotion: false });
    const values: number[] = [];
    const finished = timeline.tween(2, (progress) => values.push(progress), easeInOutCubic);

    timeline.update(1);
    expect(values).toEqual([0, 0.5]);
    timeline.update(1);
    await finished;
    expect(values).toEqual([0, 0.5, 1]);
  });

  it('waits in frame deltas and validates invalid values', async () => {
    const timeline = new Timeline({ reducedMotion: false });
    const finished = timeline.wait(0.5);
    const onFinished = vi.fn();
    void finished.then(onFinished);

    timeline.update(0.25);
    await Promise.resolve();
    expect(onFinished).not.toHaveBeenCalled();
    timeline.update(0.25);
    await finished;
    expect(onFinished).toHaveBeenCalledOnce();
    expect(() => timeline.update(-1)).toThrow(RangeError);
    expect(() => timeline.wait(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });

  it('shows final static frames immediately for reduced motion', async () => {
    const update = vi.fn();
    const timeline = new Timeline({ reducedMotion: true });

    await timeline.tween(10, update);

    expect(update).toHaveBeenCalledOnce();
    expect(update).toHaveBeenCalledWith(1);
    timeline.update(10);
    expect(update).toHaveBeenCalledOnce();
  });

  it('freezes loops and finishes tweens when motion preference changes', async () => {
    const timeline = new Timeline({ reducedMotion: false });
    const tweenUpdate = vi.fn();
    const loopUpdate = vi.fn();
    const finished = timeline.tween(10, tweenUpdate);
    const stopLoop = timeline.loop(4, loopUpdate);

    timeline.update(1);
    loopUpdate.mockClear();
    timeline.setReducedMotion(true);
    await finished;
    expect(tweenUpdate).toHaveBeenLastCalledWith(1);
    expect(loopUpdate).toHaveBeenCalledWith(0.5);

    loopUpdate.mockClear();
    timeline.update(1);
    expect(loopUpdate).not.toHaveBeenCalled();
    timeline.setReducedMotion(false);
    timeline.update(1);
    expect(loopUpdate).toHaveBeenCalledOnce();
    stopLoop();
  });

  it('skips pending animations to their final frame and stops pause loops', async () => {
    const timeline = new Timeline({ reducedMotion: false });
    const tweenUpdate = vi.fn();
    const loopUpdate = vi.fn();
    const stopLoop = timeline.loop(4, loopUpdate);
    const finished = timeline.tween(2, tweenUpdate);

    timeline.skip();
    await finished;

    expect(tweenUpdate).toHaveBeenLastCalledWith(1);
    expect(loopUpdate).toHaveBeenLastCalledWith(1);
    loopUpdate.mockClear();
    timeline.update(1);
    expect(loopUpdate).not.toHaveBeenCalled();
    stopLoop();
  });

  it('rejects tween callback failures and remains usable', async () => {
    const timeline = new Timeline({ reducedMotion: false });
    const error = new Error('animation failed');
    const failed = timeline.tween(1, () => {
      throw error;
    });

    timeline.update(1);
    await expect(failed).rejects.toBe(error);

    await expect(timeline.tween(0, () => undefined)).resolves.toBeUndefined();
  });

  it('cancels pending work on disposal and ignores repeated disposal', async () => {
    const timeline = new Timeline({ reducedMotion: false });
    const finished = timeline.wait(10);

    timeline.dispose();
    timeline.dispose();

    await expect(finished).resolves.toBeUndefined();
    expect(() => timeline.update(1)).toThrow('disposed');
  });
});
