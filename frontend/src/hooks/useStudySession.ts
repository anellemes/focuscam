import { useCallback, useEffect, useRef, useState } from 'react';
import { useCamera } from './useCamera';
import { useFaceDetection } from './useFaceDetection';
import { estimateHeadPose } from '../services/HeadPoseEstimator';
import { FocusAnalyzer, type FocusState } from '../services/FocusAnalyzer';
import { api, type SessionResponse } from '../services/api';
import type { CameraStatus } from '../cv/types';

export type SessionLifecycle = 'idle' | 'starting' | 'running' | 'paused' | 'finishing' | 'finished' | 'error';

export interface SessionTotals {
  focusedSeconds: number;
  distractedSeconds: number;
  awaySeconds: number;
}

interface UseStudySessionResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  lifecycle: SessionLifecycle;
  focusState: FocusState;
  totals: SessionTotals;
  session: SessionResponse | null;
  error: string | null;
  start: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  finish: () => Promise<SessionResponse | null>;
}

/**
 * Orchestrates a full study session: owns the camera + face detection +
 * head-pose + focus classification pipeline, accumulates time spent in each
 * FocusState via a rAF ticker (decoupled from detection frame rate so the
 * displayed timer stays smooth even if inference briefly lags), and persists
 * the result to the backend when the session finishes.
 */
export function useStudySession(): UseStudySessionResult {
  const { videoRef, status: cameraStatus } = useCamera();
  const [lifecycle, setLifecycle] = useState<SessionLifecycle>('idle');
  const [focusState, setFocusState] = useState<FocusState>('focused');
  const [totals, setTotals] = useState<SessionTotals>({
    focusedSeconds: 0,
    distractedSeconds: 0,
    awaySeconds: 0,
  });
  const [session, setSession] = useState<SessionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const detectionEnabled = lifecycle === 'running';
  const { detection } = useFaceDetection(videoRef, detectionEnabled);

  const analyzerRef = useRef<FocusAnalyzer>(new FocusAnalyzer());
  const lastTickRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const latestDetectionRef = useRef<typeof detection>(null);

  useEffect(() => {
    latestDetectionRef.current = detection;
  }, [detection]);

  const tick = useCallback((now: number) => {
    if (lastTickRef.current === null) {
      lastTickRef.current = now;
    }
    const deltaSeconds = (now - lastTickRef.current) / 1000;
    lastTickRef.current = now;

    const currentDetection = latestDetectionRef.current;
    const matrix = currentDetection?.transformationMatrix ?? null;
    const pose = estimateHeadPose(matrix);
    const state = analyzerRef.current.update(pose, now);
    setFocusState(state);

    setTotals((prev) => {
      switch (state) {
        case 'focused':
          return { ...prev, focusedSeconds: prev.focusedSeconds + deltaSeconds };
        case 'distracted':
          return { ...prev, distractedSeconds: prev.distractedSeconds + deltaSeconds };
        case 'away':
          return { ...prev, awaySeconds: prev.awaySeconds + deltaSeconds };
      }
    });

    rafIdRef.current = requestAnimationFrame(tick);
  }, []);

  const stopTicking = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastTickRef.current = null;
  }, []);

  useEffect(() => {
    if (lifecycle === 'running') {
      rafIdRef.current = requestAnimationFrame(tick);
    } else {
      stopTicking();
    }
    return stopTicking;
  }, [lifecycle, tick, stopTicking]);

  const start = useCallback(async () => {
    setError(null);
    setLifecycle('starting');
    try {
      const created = await api.startSession();
      setSession(created);
      analyzerRef.current.reset();
      setTotals({ focusedSeconds: 0, distractedSeconds: 0, awaySeconds: 0 });
      setFocusState('focused');
      setLifecycle('running');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start session');
      setLifecycle('error');
    }
  }, []);

  const pause = useCallback(() => {
    setLifecycle((current) => (current === 'running' ? 'paused' : current));
  }, []);

  const resume = useCallback(() => {
    setLifecycle((current) => (current === 'paused' ? 'running' : current));
  }, []);

  const finish = useCallback(async (): Promise<SessionResponse | null> => {
    if (!session) return null;
    setLifecycle('finishing');
    try {
      const finished = await api.finishSession(session.id, {
        focused_seconds: totals.focusedSeconds,
        distracted_seconds: totals.distractedSeconds,
        away_seconds: totals.awaySeconds,
      });
      setSession(finished);
      setLifecycle('finished');
      return finished;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to finish session');
      setLifecycle('error');
      return null;
    }
  }, [session, totals]);

  return {
    videoRef,
    cameraStatus,
    lifecycle,
    focusState,
    totals,
    session,
    error,
    start,
    pause,
    resume,
    finish,
  };
}
