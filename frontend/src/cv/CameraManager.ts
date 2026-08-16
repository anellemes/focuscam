export type FrameCallback = (video: HTMLVideoElement, timestampMs: number) => void | Promise<void>;

interface CameraManagerOptions {
  /**
   * Target Computer Vision inference rate in frames per second. The camera
   * itself keeps rendering at its native 30–60 FPS via the <video> element —
   * this only throttles how often we run (expensive) model inference on top
   * of it. Spec target: 10–20 FPS.
   */
  targetFps?: number;
}

/**
 * Runs a callback against a <video> element at a controlled rate using
 * requestAnimationFrame for scheduling (so it pauses automatically in
 * background tabs) combined with a time-based throttle for the actual
 * inference rate. Skips a scheduled run entirely if the previous one is
 * still in flight, so slow inference can never pile up concurrent calls.
 */
export class CameraManager {
  private readonly video: HTMLVideoElement;
  private readonly targetIntervalMs: number;
  private rafId: number | null = null;
  private lastRunMs = 0;
  private running = false;
  private busy = false;
  private callback: FrameCallback | null = null;

  constructor(video: HTMLVideoElement, { targetFps = 15 }: CameraManagerOptions = {}) {
    this.video = video;
    this.targetIntervalMs = 1000 / targetFps;
  }

  start(callback: FrameCallback): void {
    this.callback = callback;
    this.running = true;
    this.lastRunMs = -Infinity;
    this.scheduleNext();
  }

  stop(): void {
    this.running = false;
    this.callback = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private scheduleNext(): void {
    this.rafId = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    if (!this.running) return;
    this.scheduleNext();

    if (this.busy) return;
    if (now - this.lastRunMs < this.targetIntervalMs) return;
    // readyState 2 = HAVE_CURRENT_DATA — a frame is actually available to read.
    if (this.video.readyState < 2) return;

    this.lastRunMs = now;
    this.busy = true;

    const result = this.callback?.(this.video, now);
    if (result instanceof Promise) {
      result.finally(() => {
        this.busy = false;
      });
    } else {
      this.busy = false;
    }
  };
}
