/**
 * High-level camera lifecycle status, surfaced by useCamera() and rendered by
 * CameraPreview. Kept intentionally coarse — component-level UI copy maps
 * each of these to a specific message (see CameraPreview.tsx).
 */
export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'permission-denied'
  | 'unavailable'
  | 'disconnected';

export interface CameraError {
  status: 'permission-denied' | 'unavailable' | 'disconnected';
  message: string;
}

/** Normalized 3D landmark point returned by MediaPipe Face Landmarker (0–1 range for x/y). */
export interface FaceLandmarkPoint {
  x: number;
  y: number;
  z: number;
}

/**
 * 16-element, row-major 4x4 matrix (m[row * 4 + col]) mapping face model
 * space to camera space, provided by MediaPipe when
 * outputFacialTransformationMatrixes is enabled. Its upper-left 3x3 block is
 * the face's rotation relative to the camera — see HeadPoseEstimator.ts.
 */
export type FacialTransformationMatrix = number[];

/**
 * Result of running face detection on a single video frame.
 * `landmarks` and `transformationMatrix` are null whenever `present` is
 * false — there's nothing to draw or estimate pose from.
 */
export interface FaceDetection {
  present: boolean;
  landmarks: FaceLandmarkPoint[] | null;
  transformationMatrix: FacialTransformationMatrix | null;
  /**
   * MediaPipe's FaceLandmarker doesn't expose a single scalar detection
   * confidence — presence itself (a face was found in the frame at all) is
   * treated as full confidence for this MVP. Revisit if a future model
   * variant exposes a real score.
   */
  confidence: number;
}

export type FaceModelStatus = 'loading' | 'ready' | 'error';

