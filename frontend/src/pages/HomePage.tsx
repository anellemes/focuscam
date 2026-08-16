import { Link } from 'react-router-dom';
import { GlowBackdrop } from '../components/GlowBackdrop';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/EmptyState';
import { DailyGoalCard } from '../components/DailyGoalCard';
import { useHomeStats } from '../hooks/useHomeStats';
import { formatDuration, formatFocusScore } from '../utils/format';

export function HomePage() {
  const { stats } = useHomeStats();

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg">
      <GlowBackdrop />

      <main className="mx-auto flex max-w-2xl flex-col items-center gap-10 px-6 pb-20 pt-24 text-center">
        <div className="flex flex-col items-center gap-3">
          <span className="font-display text-2xl font-bold tracking-tight text-accent">
            FocusCam
          </span>
          <h1 className="font-display text-3xl font-semibold text-text sm:text-4xl">
            Turn your study sessions into measurable progress.
          </h1>
        </div>

        {stats ? (
          <div className="flex w-full flex-col gap-3">
            <div className="flex w-full flex-col gap-3 sm:flex-row">
              <StatCard label="Today's study time" value={formatDuration(stats.todayStudySeconds)} />
              <StatCard
                label="Average focus"
                value={
                  stats.averageFocusScore === null ? '—' : formatFocusScore(stats.averageFocusScore)
                }
              />
              <StatCard label="Current streak" value={`🔥 ${stats.currentStreakDays} days`} />
            </div>
            <DailyGoalCard todayStudySeconds={stats.todayStudySeconds} />
          </div>
        ) : (
          <EmptyState />
        )}

        <div className="flex flex-col items-center gap-3">
          <Link to="/session" className="btn-primary">
            Start Study Session
          </Link>
          <Link to="/dashboard" className="text-sm font-medium text-accent hover:underline">
            View session history
          </Link>
        </div>
      </main>
    </div>
  );
}
