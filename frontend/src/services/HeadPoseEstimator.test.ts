import { describe, it, expect } from 'vitest';
import { estimateHeadPose } from './HeadPoseEstimator';

const DEG_TO_RAD = Math.PI / 180;

/** Builds a 16-element row-major 4x4 matrix from a 3x3 rotation (row-major), zero translation. */
function toMatrix4(r: number[][]): number[] {
  return [
    r[0][0], r[0][1], r[0][2], 0,
    r[1][0], r[1][1], r[1][2], 0,
    r[2][0], r[2][1], r[2][2], 0,
    0, 0, 0, 1,
  ];
}

function identity(): number[][] {
  return [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
}

function yawMatrix(deg: number): number[][] {
  const a = deg * DEG_TO_RAD;
  return [
    [Math.cos(a), 0, Math.sin(a)],
    [0, 1, 0],
    [-Math.sin(a), 0, Math.cos(a)],
  ];
}

function pitchMatrix(deg: number): number[][] {
  const a = deg * DEG_TO_RAD;
  return [
    [1, 0, 0],
    [0, Math.cos(a), -Math.sin(a)],
    [0, Math.sin(a), Math.cos(a)],
  ];
}

function rollMatrix(deg: number): number[][] {
  const a = deg * DEG_TO_RAD;
  return [
    [Math.cos(a), -Math.sin(a), 0],
    [Math.sin(a), Math.cos(a), 0],
    [0, 0, 1],
  ];
}

describe('estimateHeadPose', () => {
  it('returns null when matrix is null', () => {
    expect(estimateHeadPose(null)).toBeNull();
  });

  it('returns null when matrix is too short', () => {
    expect(estimateHeadPose([1, 2, 3])).toBeNull();
  });

  it('returns all zeros for identity rotation', () => {
    const pose = estimateHeadPose(toMatrix4(identity()));
    expect(pose).not.toBeNull();
    expect(pose!.yaw).toBeCloseTo(0, 5);
    expect(pose!.pitch).toBeCloseTo(0, 5);
    expect(pose!.roll).toBeCloseTo(0, 5);
  });

  it('recovers a pure yaw rotation', () => {
    const pose = estimateHeadPose(toMatrix4(yawMatrix(30)));
    expect(pose!.yaw).toBeCloseTo(30, 3);
    expect(pose!.pitch).toBeCloseTo(0, 3);
    expect(pose!.roll).toBeCloseTo(0, 3);
  });

  it('recovers a pure pitch rotation', () => {
    const pose = estimateHeadPose(toMatrix4(pitchMatrix(20)));
    expect(pose!.pitch).toBeCloseTo(20, 3);
    expect(pose!.yaw).toBeCloseTo(0, 3);
    expect(pose!.roll).toBeCloseTo(0, 3);
  });

  it('recovers a pure roll rotation', () => {
    const pose = estimateHeadPose(toMatrix4(rollMatrix(15)));
    expect(pose!.roll).toBeCloseTo(15, 3);
    expect(pose!.yaw).toBeCloseTo(0, 3);
    expect(pose!.pitch).toBeCloseTo(0, 3);
  });

  it('recovers negative yaw', () => {
    const pose = estimateHeadPose(toMatrix4(yawMatrix(-40)));
    expect(pose!.yaw).toBeCloseTo(-40, 3);
  });
});
