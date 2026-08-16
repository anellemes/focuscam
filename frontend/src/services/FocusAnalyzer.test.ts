import { describe, it, expect, beforeEach } from 'vitest';
import { FocusAnalyzer } from './FocusAnalyzer';
import type { HeadPose } from './HeadPoseEstimator';

function pose(yaw: number, pitch: number, roll = 0): HeadPose {
  return { yaw, pitch, roll };
}

describe('FocusAnalyzer', () => {
  let analyzer: FocusAnalyzer;

  beforeEach(() => {
    analyzer = new FocusAnalyzer({
      yawThresholdDeg: 25,
      pitchThresholdDeg: 20,
      smoothingWindowMs: 1000,
      minSamplesToSwitch: 3,
    });
  });

  it('starts as focused', () => {
    expect(analyzer.getState()).toBe('focused');
  });

  it('stays focused with small head movements', () => {
    let t = 0;
    for (let i = 0; i < 5; i++) {
      t += 100;
      analyzer.update(pose(5, 5), t);
    }
    expect(analyzer.getState()).toBe('focused');
  });

  it('switches to distracted after sustained large yaw', () => {
    let t = 0;
    let state = analyzer.getState();
    for (let i = 0; i < 6; i++) {
      t += 100;
      state = analyzer.update(pose(40, 0), t);
    }
    expect(state).toBe('distracted');
  });

  it('switches to away when no face detected', () => {
    let t = 0;
    let state = analyzer.getState();
    for (let i = 0; i < 6; i++) {
      t += 100;
      state = analyzer.update(null, t);
    }
    expect(state).toBe('away');
  });

  it('does not flicker on a single noisy frame', () => {
    let t = 0;
    for (let i = 0; i < 5; i++) {
      t += 100;
      analyzer.update(pose(5, 5), t);
    }
    t += 100;
    analyzer.update(pose(45, 45), t);
    expect(analyzer.getState()).toBe('focused');
  });

  it('recovers to focused after distraction ends', () => {
    let t = 0;
    for (let i = 0; i < 6; i++) {
      t += 100;
      analyzer.update(pose(40, 0), t);
    }
    for (let i = 0; i < 6; i++) {
      t += 100;
      analyzer.update(pose(0, 0), t);
    }
    expect(analyzer.getState()).toBe('focused');
  });

  it('reset() clears buffer and state', () => {
    let t = 0;
    for (let i = 0; i < 6; i++) {
      t += 100;
      analyzer.update(pose(40, 0), t);
    }
    analyzer.reset();
    expect(analyzer.getState()).toBe('focused');
  });
});
