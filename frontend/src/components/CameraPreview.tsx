import { useState } from 'react';
import { useCamera } from '../hooks/useCamera';
import { useFaceDetection } from '../hooks/useFaceDetection';

const STATUS_COPY: Record<string, { title: string; body?: string; showRetry?: boolean }> = {
  requesting: { title: 'Preparing your camera…' },
  'permission-denied': {
    title: 'Camera access is required for FocusCam.',
    body: 'Allow camera access in your browser settings, then try again.',
    showRetry: true,
  },
  unavailable: {
    title: 'Camera unavailable.',
    body: 'Check your browser permissions, or that no other app is using the camera.',
    showRetry: true,
  },
  disconnected: {
    title: 'Camera disconnected.',
    body: 'Reconnect your camera and try again.',
    showRetry: true,
  },
};

export function CameraPreview() {
  const { videoRef, status, requestCamera } = useCamera();
  const [showOverlay, setShowOverlay] = useState(true);

  const isActive = status === 'active';
  const { detection, modelStatus } = useFaceDetection(videoRef, isActive && showOverlay);
  const statusInfo = STATUS_COPY[status];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-[20px] border-2 border-soft bg-text/90">
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full scale-x-[-1] object-cover transition-opacity ${
            isActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {!isActive && statusInfo && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-cream">
            <p className="font-display text-base font-semibold">{statusInfo.title}</p>
            {statusInfo.body && (
              <p className="max-w-xs text-sm text-cream/80">{statusInfo.body}</p>
            )}
            {statusInfo.showRetry && (
              <button
                type="button"
                onClick={requestCamera}
                className="rounded-full bg-cream/15 px-4 py-1.5 text-sm font-medium text-cream transition hover:bg-cream/25"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {isActive && (
          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-text/60 px-3 py-1 text-xs font-medium text-cream">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Camera active
          </div>
        )}

        {isActive && showOverlay && (
          <div
            data-testid="ai-overlay"
            className="absolute inset-x-3 bottom-3 rounded-xl bg-text/60 px-3 py-2 font-mono text-xs text-cream"
          >
            {modelStatus === 'loading' && <p>Preparing your AI study assistant…</p>}
            {modelStatus === 'error' && (
              <p>Couldn&apos;t load the AI model. Overlay will retry next session.</p>
            )}
            {modelStatus === 'ready' && detection?.present && (
              <p>Face detected ✓ · {detection.landmarks?.length ?? 0} landmarks</p>
            )}
            {modelStatus === 'ready' && detection && !detection.present && (
              <p>Move into the camera frame.</p>
            )}
            {modelStatus === 'ready' && !detection && <p>Looking for your face…</p>}
          </div>
        )}
      </div>

      <label className="flex w-fit items-center gap-2 self-end text-sm text-text-secondary">
        <input
          type="checkbox"
          checked={showOverlay}
          onChange={(e) => setShowOverlay(e.target.checked)}
          className="h-4 w-4 accent-accent"
        />
        Show AI Overlay
      </label>
    </div>
  );
}
