import { Link } from 'react-router-dom';
import { useStudySession } from '../hooks/useStudySession';
import type { FocusState } from '../services/FocusAnalyzer';

const CAMERA_STATUS_COPY: Record<string, { title: string; body?: string }> = {
  requesting: { title: 'Preparing your camera…' },
  idle: { title: 'Preparing your camera…' },
  'permission-denied': {
    title: 'Camera access is required for FocusCam.',
    body: 'Allow camera access in your browser settings, then try again.',
  },
  unavailable: {
    title: 'Camera unavailable.',
    body: 'Check your browser permissions, or that no other app is using the camera.',
  },
  disconnected: {
    title: 'Camera disconnected.',
    body: 'Reconnect your camera and try again.',
  },
};

const FOCUS_COPY: Record<FocusState, { label: string; dotClass: string }> = {
  focused: { label: 'Focused', dotClass: 'bg-success' },
  distracted: { label: 'Distracted', dotClass: 'bg-warning' },
  away: { label: 'Away', dotClass: 'bg-error' },
};

function formatDuration(totalSeconds: number): string {
  const seconds = Math.floor(totalSeconds);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function SessionPage() {
  const {
    videoRef,
    cameraStatus,
    lifecycle,
    focusState,
    totals,
    error,
    start,
    pause,
    resume,
    finish,
  } = useStudySession();

  const isCameraActive = cameraStatus === 'active';
  const cameraCopy = CAMERA_STATUS_COPY[cameraStatus];
  const focusCopy = FOCUS_COPY[focusState];
  const totalSeconds = totals.focusedSeconds + totals.distractedSeconds + totals.awaySeconds;

  return (
    <div className="flex min-h-screen flex-col items-center gap-6 bg-bg px-6 py-16">
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="font-display text-xl font-semibold text-text">Study session 🌸</p>
        {lifecycle === 'idle' && (
          <p className="max-w-sm text-sm text-text-secondary">
            Start a session to begin tracking your focus.
          </p>
        )}
        {error && <p className="max-w-sm text-sm text-error">{error}</p>}
      </div>

      <div className="w-full max-w-lg">
        <div className="relative aspect-video w-full overflow-hidden rounded-[20px] border-2 border-soft bg-text/90">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`h-full w-full scale-x-[-1] object-cover transition-opacity ${
              isCameraActive ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {!isCameraActive && cameraCopy && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-cream">
              <p className="font-display text-base font-semibold">{cameraCopy.title}</p>
              {cameraCopy.body && (
                <p className="max-w-xs text-sm text-cream/80">{cameraCopy.body}</p>
              )}
            </div>
          )}

          {isCameraActive && (
            <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-text/60 px-3 py-1 text-xs font-medium text-cream">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Camera active
            </div>
          )}

          {(lifecycle === 'running' || lifecycle === 'paused') && (
            <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-text/60 px-3 py-1 text-xs font-medium text-cream">
              <span className={`h-1.5 w-1.5 rounded-full ${focusCopy.dotClass}`} />
              {focusCopy.label}
            </div>
          )}
        </div>
      </div>

      {(lifecycle === 'running' || lifecycle === 'paused' || lifecycle === 'finished') && (
        <div className="grid w-full max-w-lg grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl border border-soft bg-cream px-4 py-3">
            <p className="text-xs text-text-secondary">Focused</p>
            <p className="font-display text-lg font-semibold text-success">
              {formatDuration(totals.focusedSeconds)}
            </p>
          </div>
          <div className="rounded-2xl border border-soft bg-cream px-4 py-3">
            <p className="text-xs text-text-secondary">Distracted</p>
            <p className="font-display text-lg font-semibold text-warning">
              {formatDuration(totals.distractedSeconds)}
            </p>
          </div>
          <div className="rounded-2xl border border-soft bg-cream px-4 py-3">
            <p className="text-xs text-text-secondary">Away</p>
            <p className="font-display text-lg font-semibold text-error">
              {formatDuration(totals.awaySeconds)}
            </p>
          </div>
        </div>
      )}

      {totalSeconds > 0 && (lifecycle === 'running' || lifecycle === 'paused' || lifecycle === 'finished') && (
        <p className="text-sm text-text-secondary">
          Total time: {formatDuration(totalSeconds)}
        </p>
      )}

      <div className="flex items-center gap-3">
        {lifecycle === 'idle' && (
          <button
            type="button"
            onClick={start}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-cream shadow-soft transition hover:opacity-90"
          >
            Start Study Session
          </button>
        )}

        {lifecycle === 'starting' && (
          <button
            type="button"
            disabled
	    className="rounded-full bg-accent/60 px-6 py-2.5 text-sm font-semibold text-cream"
	 >
            Starting…
          </button>
        )}

        {lifecycle === 'running' && (
          <>
            <button
              type="button"
              onClick={pause}
              className="rounded-full border border-soft bg-cream px-5 py-2.5 text-sm font-semibold text-text transition hover:bg-soft"
            >
              Pause
            </button>
            <button
              type="button"
              onClick={finish}
              className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-cream shadow-soft transition hover:opacity-90"
            >
              Finish
            </button>
          </>
        )}

        {lifecycle === 'paused' && (
          <>
            <button
              type="button"
              onClick={resume}
              className="rounded-full border border-soft bg-cream px-5 py-2.5 text-sm font-semibold text-text transition hover:bg-soft"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={finish}
              className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-cream shadow-soft transition hover:opacity-90"
            >
              Finish
            </button>
          </>
        )}

        {lifecycle === 'finishing' && (
          <button
            type="button"
            disabled
            className="rounded-full bg-accent/60 px-6 py-2.5 text-sm font-semibold text-cream"
          >
            Saving…
          </button>
        )}

        {lifecycle === 'finished' && (
          <p className="font-display text-base font-semibold text-success">
            Session saved 🌸
          </p>
        )}

        {lifecycle === 'error' && (
          <button
            type="button"
            onClick={start}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-cream shadow-soft transition hover:opacity-90"
          >
            Try again
          </button>
        )}
      </div>

      <p className="max-w-sm text-center text-xs text-text-secondary">
        🔒 Your camera video is processed locally. Raw video is not uploaded or stored.
      </p>

      <Link to="/" className="text-sm font-medium text-accent hover:underline">
        Back to home
      </Link>
    </div>
  );
}
