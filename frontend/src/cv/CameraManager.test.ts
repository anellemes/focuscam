import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CameraManager } from './CameraManager';

function fakeVideo(readyState = 2): HTMLVideoElement {
  return { readyState } as unknown as HTMLVideoElement;
}

/** Drives requestAnimationFrame manually so we control timing precisely. */
function installManualRaf() {
  let now = 0;
  const callbacks: FrameRequestCallback[] = [];

  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    callbacks.push(cb);
    return callbacks.length;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});

  return {
    advance(ms: number) {
      now += ms;
      const pending = callbacks.splice(0, callbacks.length);
      pending.forEach((cb) => cb(now));
    },
  };
}

describe('CameraManager', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('runs the callback on the first eligible frame', () => {
    const raf = installManualRaf();
    const video = fakeVideo();
    const manager = new CameraManager(video, { targetFps: 10 });
    const callback = vi.fn();

    manager.start(callback);
    raf.advance(0);

    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('throttles inference to roughly the target FPS', () => {
    const raf = installManualRaf();
    const video = fakeVideo();
    const manager = new CameraManager(video, { targetFps: 10 }); // ~100ms interval
    const callback = vi.fn();

    manager.start(callback);
    raf.advance(0); // first run
    raf.advance(30); // too soon, should be skipped
    raf.advance(30); // still too soon (60ms elapsed)
    raf.advance(50); // now 110ms elapsed, should run again

    expect(callback).toHaveBeenCalledTimes(2);
  });

  it('does not read frames before the video has data (readyState < 2)', () => {
    const raf = installManualRaf();
    const video = fakeVideo(0);
    const manager = new CameraManager(video, { targetFps: 10 });
    const callback = vi.fn();

    manager.start(callback);
    raf.advance(0);

    expect(callback).not.toHaveBeenCalled();
  });

  it('does not overlap calls while a previous async frame is still in flight', async () => {
    const raf = installManualRaf();
    const video = fakeVideo();
    const manager = new CameraManager(video, { targetFps: 100 }); // ~10ms interval
    let resolveFirst: () => void = () => {};
    const callback = vi
      .fn()
      .mockImplementationOnce(() => new Promise<void>((resolve) => (resolveFirst = resolve)))
      .mockImplementation(() => Promise.resolve());

    manager.start(callback);
    raf.advance(0); // kicks off the first (still-pending) call
    raf.advance(50); // would be eligible again, but previous call hasn't resolved

    expect(callback).toHaveBeenCalledTimes(1);

    resolveFirst();
    await Promise.resolve();
    await Promise.resolve();

    raf.advance(50);
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it('stops scheduling further runs after stop()', () => {
    const raf = installManualRaf();
    const video = fakeVideo();
    const manager = new CameraManager(video, { targetFps: 10 });
    const callback = vi.fn();

    manager.start(callback);
    raf.advance(0);
    manager.stop();
    raf.advance(200);

    expect(callback).toHaveBeenCalledTimes(1);
  });
});
