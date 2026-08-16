import { useEffect, useRef, useState, type RefObject } from 'react';
import { CameraManager } from '../cv/CameraManager';
import { detectFace, preloadFaceLandmarker } from '../cv/FaceLandmarker';
import type { FaceDetection, FaceModelStatus } from '../cv/types';

interface UseFaceDetectionResult {
  detection: FaceDetection | null;
  modelStatus: FaceModelStatus;
}

/**
 * Loads the Face Landmarker model and, once ready, runs it against the given
 * video element at a throttled rate (via CameraManager) whenever `enabled` is
 * true. Cleans up the inference loop whenever `enabled` goes false or the
 * component unmounts — the model itself stays cached across mounts since
 * loading it is comparatively expensive.
 */
export function useFaceDetection(
  videoRef: RefObject<HTMLVideoElement | null>,
  enabled: boolean,
): UseFaceDetectionResult {
  const [detection, setDetection] = useState<FaceDetection | null>(null);
  const [modelStatus, setModelStatus] = useState<FaceModelStatus>('loading');
  const managerRef = useRef<CameraManager | null>(null);

  useEffect(() => {
    if (!enabled || !videoRef.current) {
      return;
    }

    let cancelled = false;
    setModelStatus('loading');

    preloadFaceLandmarker()
      .then(() => {
        if (cancelled || !videoRef.current) return;
        setModelStatus('ready');

        const manager = new CameraManager(videoRef.current, { targetFps: 15 });
        managerRef.current = manager;
        manager.start((video, timestampMs) =>
          detectFace(video, timestampMs)
            .then((result) => {
              if (!cancelled) setDetection(result);
            })
            .catch(() => {
              // A single failed inference frame isn't worth surfacing to the
              // user — the next frame will just try again.
            }),
        );
      })
      .catch(() => {
        if (!cancelled) setModelStatus('error');
      });

    return () => {
      cancelled = true;
      managerRef.current?.stop();
      managerRef.current = null;
    };
  }, [enabled, videoRef]);

  return { detection, modelStatus };
}
