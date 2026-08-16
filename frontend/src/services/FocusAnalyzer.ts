import type { HeadPose } from './HeadPoseEstimator';

export type FocusState = 'focused' | 'distracted' | 'away';

export interface FocusAnalyzerConfig {
  yawThresholdDeg: number;
  pitchThresholdDeg: number;
  smoothingWindowMs: number;
  minSamplesToSwitch: number;
}

export const DEFAULT_FOCUS_CONFIG: FocusAnalyzerConfig = {
  yawThresholdDeg: 25,
  pitchThresholdDeg: 20,
  smoothingWindowMs: 1500,
  minSamplesToSwitch: 3,
};

interface Sample {
  timestampMs: number;
  rawState: FocusState;
}

export class FocusAnalyzer {
  private config: FocusAnalyzerConfig;
  private buffer: Sample[] = [];
  private currentState: FocusState = 'focused';

  constructor(config: Partial<FocusAnalyzerConfig> = {}) {
    this.config = { ...DEFAULT_FOCUS_CONFIG, ...config };
  }

  private classifyRaw(pose: HeadPose | null): FocusState {
    if (!pose) return 'away';
    const { yaw, pitch } = pose;
    if (Math.abs(yaw) > this.config.yawThresholdDeg || Math.abs(pitch) > this.config.pitchThresholdDeg) {
      return 'distracted';
    }
    return 'focused';
  }

  private pruneBuffer(nowMs: number) {
    const cutoff = nowMs - this.config.smoothingWindowMs;
    this.buffer = this.buffer.filter((s) => s.timestampMs >= cutoff);
  }

  update(pose: HeadPose | null, timestampMs: number): FocusState {
    const rawState = this.classifyRaw(pose);
    this.buffer.push({ timestampMs, rawState });
    this.pruneBuffer(timestampMs);

    if (this.buffer.length < this.config.minSamplesToSwitch) {
      return this.currentState;
    }

    const counts: Record<FocusState, number> = { focused: 0, distracted: 0, away: 0 };
    for (const sample of this.buffer) {
      counts[sample.rawState] += 1;
    }

    const majority = (Object.entries(counts) as [FocusState, number][]).reduce((best, entry) =>
      entry[1] > best[1] ? entry : best
    )[0];

    if (majority !== this.currentState) {
      const majorityCount = counts[majority];
      if (majorityCount >= this.config.minSamplesToSwitch) {
        this.currentState = majority;
      }
    }

    return this.currentState;
  }

  getState(): FocusState {
    return this.currentState;
  }

  reset() {
    this.buffer = [];
    this.currentState = 'focused';
  }
}
