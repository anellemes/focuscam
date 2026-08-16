import { useCallback, useEffect, useRef, useState } from 'react';
import type { CameraStatus } from '../cv/types';

interface UseCameraOptions {
  /** Preferred facing mode. 'user' (front) by default; mobile can request 'environment'. */
  facingMode?: 'user' | 'environment';
}

interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  /** Re-attempts getUserMedia, e.g. after the user grants permission or plugs a camera back in. */
  requestCamera: () => void;
}

/**
 * Owns the raw camera MediaStream lifecycle: requesting permission, attaching
 * to a <video> element, detecting disconnects, and always stopping tracks on
 * unmount so the camera light actually turns off. Contains no Computer Vision
 * logic — that lives in frontend/src/cv/ (Phase 4+) and reads frames from the
 * <video> element this hook manages.
 */
export function useCamera({ facingMode = 'user' }: UseCameraOptions = {}): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>('idle');

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const requestCamera = useCallback(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unavailable');
      return;
    }

    setStatus('requesting');
    stopStream();

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode }, audio: false })
      .then((stream) => {
        streamRef.current = stream;

        stream.getVideoTracks().forEach((track) => {
          track.addEventListener('ended', () => setStatus('disconnected'));
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setStatus('active');
      })
      .catch((error: DOMException) => {
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          setStatus('permission-denied');
        } else {
          setStatus('unavailable');
        }
      });
  }, [facingMode, stopStream]);

  useEffect(() => {
    requestCamera();
    return stopStream;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { videoRef, status, requestCamera };
}
