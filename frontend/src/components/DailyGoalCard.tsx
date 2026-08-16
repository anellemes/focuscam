import { useEffect, useRef, useState } from 'react';
import { useDailyGoal } from '../hooks/useDailyGoal';
import { playCelebrationChime } from '../utils/chime';

interface DailyGoalCardProps {
  todayStudySeconds: number;
}

export function DailyGoalCard({ todayStudySeconds }: DailyGoalCardProps) {
  const { goalMinutes, setGoalMinutes } = useDailyGoal();
  const [isEditing, setIsEditing] = useState(false);
  const [draftMinutes, setDraftMinutes] = useState(String(goalMinutes));
  const celebratedRef = useRef(false);

  const goalSeconds = goalMinutes * 60;
  const progress = goalSeconds > 0 ? Math.min(todayStudySeconds / goalSeconds, 1) : 0;
  const goalReached = todayStudySeconds >= goalSeconds && goalSeconds > 0;
  const todayMinutes = Math.floor(todayStudySeconds / 60);

  useEffect(() => {
    if (goalReached && !celebratedRef.current) {
      celebratedRef.current = true;
      playCelebrationChime();
    }
    if (!goalReached) {
      celebratedRef.current = false;
    }
  }, [goalReached]);

  function startEditing() {
    setDraftMinutes(String(goalMinutes));
    setIsEditing(true);
  }

  function saveGoal() {
    const parsed = Number(draftMinutes);
    if (Number.isFinite(parsed) && parsed > 0) {
      setGoalMinutes(parsed);
    }
    setIsEditing(false);
  }

  return (
    <div className="card flex flex-col gap-3 px-5 py-4 text-left">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-text-secondary">Daily focus goal</span>
        {isEditing ? (
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={1}
              value={draftMinutes}
              onChange={(e) => setDraftMinutes(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveGoal();
                if (e.key === 'Escape') setIsEditing(false);
              }}
              className="w-16 rounded-lg border border-soft bg-cream px-2 py-1 text-sm text-text"
              autoFocus
            />
            <button
              type="button"
              onClick={saveGoal}
              className="text-xs font-medium text-accent hover:underline"
            >
              Save
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={startEditing}
            className="text-xs font-medium text-accent hover:underline"
          >
            {goalMinutes} min · Edit
          </button>
        )}
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-soft">
        <div
          className={`h-full rounded-full transition-all ${goalReached ? 'bg-success' : 'bg-accent'}`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <span className="text-xs text-text-secondary">
        {goalReached
          ? `Goal reached today 🎉 (${todayMinutes} min)`
          : `${todayMinutes} of ${goalMinutes} min today`}
      </span>
    </div>
  );
}
