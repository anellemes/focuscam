import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import type { FaceDetection } from './types';

// WASM runtime is served locally from public/mediapipe/wasm (copied from the
// @mediapipe/tasks-vision npm package at build time — see frontend/README).
// This keeps the WASM binary itself local; only the model weights below come
// from Google's model CDN, which is normal for MediaPipe web apps and still
// respects our privacy rule since no *video* ever leaves the browser either way.
const WASM_BASE_URL = '/mediapipe/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let landmarkerPromise: Promise<FaceLandmarker> | null = null;

function getLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerPromise) {
    landmarkerPromise = FilesetResolver.forVisionTasks(WASM_BASE_URL).then((filesetResolver) =>
      FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: true,
      }),
    );
  }
  return landmarkerPromise;
}

/** Loads (and caches) the Face Landmarker model. Call ahead of time to avoid a
 * loading delay on the first detected frame. */
export async function preloadFaceLandmarker(): Promise<void> {
  await getLandmarker();
}

/** Runs face landmark detection on a single video frame. `timestampMs` must be
 * monotonically increasing per MediaPipe's VIDEO running-mode contract. */
export async function detectFace(
  video: HTMLVideoElement,
  timestampMs: number,
): Promise<FaceDetection> {
  const landmarker = await getLandmarker();
  const result = landmarker.detectForVideo(video, timestampMs);

  if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
    return { present: false, landmarks: null, transformationMatrix: null, confidence: 0 };
  }

  const matrixData = result.facialTransformationMatrixes?.[0]?.data ?? null;

  return {
    present: true,
    landmarks: result.faceLandmarks[0],
    transformationMatrix: matrixData ? Array.from(matrixData) : null,
    confidence: 1,
  };
}
