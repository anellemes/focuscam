import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type SessionResponse } from '../services/api';
import { EmptyState } from '../components/EmptyState';
import { formatDuration, formatFocusScore } from '../utils/format';

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function focusScoreFor(session: SessionResponse): number | null {
  const total = session.focused_seconds + session.distracted_seconds + session.away_seconds;
  if (total === 0) return null;
  return (session.focused_seconds / total) * 100;
}

export function DashboardPage() {
  const [sessions, setSessions] = useState<SessionResponse[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    api
      .listSessions()
      .then((result) => {
        if (!cancelled) setSessions(result);
      })
      .catch(() => {
        if (!cancelled) setSessions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const finishedSessions = (sessions ?? []).filter((s) => s.ended_at !== null);

  return (
    <div className="flex min-h-screen flex-col items-center gap-6 bg-bg px-6 py-16">
      <div className="flex w-full max-w-2xl flex-col items-center gap-2 text-center">
        <p className="font-display text-xl font-semibold text-text">Session history 🌸</p>
        <p className="max-w-sm text-sm text-text-secondary">
          A look back at every study session you&apos;ve completed.
        </p>
      </div>

      <div className="flex w-full max-w-2xl flex-col gap-3">
        {loading && (
          <p className="text-center text-sm text-text-secondary">Loading your sessions…</p>
        )}

        {!loading && finishedSessions.length === 0 && <EmptyState />}

        {!loading &&
          finishedSessions.map((session) => {
            const focusScore = focusScoreFor(session);
            return (
              <div
                key={session.id}
                className="card flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="flex flex-col gap-0.5 text-left">
                  <span className="font-display text-base font-semibold text-text">
                    {formatDate(session.started_at)}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {formatTime(session.started_at)}
                  </span>
                </div>

                <div className="flex flex-col items-end gap-0.5 text-right">
                  <span className="font-display text-base font-semibold tabular-nums text-text">
                    {formatDuration(
                      session.focused_seconds + session.distracted_seconds + session.away_seconds,
                    )}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {focusScore === null ? '—' : `${formatFocusScore(focusScore)} focused`}
                  </span>
                </div>
              </div>
            );
          })}
      </div>

      <Link to="/" className="text-sm font-medium text-accent hover:underline">
        Back to home
      </Link>
    </div>
  );
}
