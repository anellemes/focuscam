import type { FacialTransformationMatrix } from '../cv/types';

export interface HeadPose {
  yaw: number;
  pitch: number;
  roll: number;
}

const RAD_TO_DEG = 180 / Math.PI;

/**
 * Extracts yaw/pitch/roll (in degrees) from MediaPipe's facial transformation
 * matrix: a 16-element, row-major 4x4 matrix (m[row * 4 + col]) whose
 * upper-left 3x3 block is the face's rotation relative to the camera.
 *
 * Convention:
 *  - yaw   > 0  → face turned to its own right (camera's left)
 *  - pitch > 0  → face tilted up
 *  - roll  > 0  → head tilted clockwise from the camera's point of view
 *
 * Returns null if no matrix is available (no face detected this frame).
 */
export function estimateHeadPose(
  matrix: FacialTransformationMatrix | null,
): HeadPose | null {
  if (!matrix || matrix.length < 16) {
    return null;
  }

  const r02 = matrix[0 * 4 + 2];
  const r22 = matrix[2 * 4 + 2];
  const r12 = matrix[1 * 4 + 2];
  const r10 = matrix[1 * 4 + 0];
  const r11 = matrix[1 * 4 + 1];

  const clampedPitchSin = Math.max(-1, Math.min(1, -r12));

  const yaw = Math.atan2(r02, r22) * RAD_TO_DEG;
  const pitch = Math.asin(clampedPitchSin) * RAD_TO_DEG;
  const roll = Math.atan2(r10, r11) * RAD_TO_DEG;

  return { yaw, pitch, roll };
}
