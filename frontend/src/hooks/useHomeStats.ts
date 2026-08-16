import { useEffect, useState } from 'react';
import { api, type SessionResponse } from '../services/api';
import type { HomeStats } from '../types/stats';

interface UseHomeStatsResult {
  stats: HomeStats | null;
  loading: boolean;
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function computeStats(sessions: SessionResponse[]): HomeStats | null {
  const finished = sessions.filter((s) => s.ended_at !== null);
  if (finished.length === 0) return null;

  const now = new Date();

  const todayStudySeconds = finished
    .filter((s) => isSameLocalDay(new Date(s.started_at), now))
    .reduce((sum, s) => sum + s.focused_seconds, 0);

  const totalFocused = finished.reduce((sum, s) => sum + s.focused_seconds, 0);
  const totalAll = finished.reduce(
    (sum, s) => sum + s.focused_seconds + s.distracted_seconds + s.away_seconds,
    0,
  );
  const averageFocusScore = totalAll > 0 ? (totalFocused / totalAll) * 100 : null;

  const sessionDays = new Set(
    finished.map((s) => {
      const d = new Date(s.started_at);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    }),
  );

  let currentStreakDays = 0;
  const cursor = new Date(now);
  // Count backward from today; a gap (no session that day) stops the streak.
  // Today itself doesn't need a session yet to keep yesterday's streak alive
  // only if today already has one — otherwise streak is measured through yesterday.
  if (!sessionDays.has(`${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (sessionDays.has(`${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`)) {
    currentStreakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { todayStudySeconds, averageFocusScore, currentStreakDays };
}

/**
 * Returns the current user's home-page summary stats, computed from the
 * backend's session history (/api/sessions). Resolves to null when there are
 * no finished sessions yet, which the Home page renders as the empty state.
 */
export function useHomeStats(): UseHomeStatsResult {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<HomeStats | null>(null);

  useEffect(() => {
    let cancelled = false;

    api
      .listSessions()
      .then((sessions) => {
        if (!cancelled) setStats(computeStats(sessions));
      })
      .catch(() => {
        if (!cancelled) setStats(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { stats, loading };
}
