import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'focuscam.dailyGoalMinutes';
const DEFAULT_GOAL_MINUTES = 25;

function readStoredGoal(): number {
  if (typeof window === 'undefined') return DEFAULT_GOAL_MINUTES;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_GOAL_MINUTES;
}

interface UseDailyGoalResult {
  goalMinutes: number;
  setGoalMinutes: (minutes: number) => void;
}

/**
 * Persists the user's self-chosen daily focus goal (in minutes) to
 * localStorage. This is a per-device preference, not backend data — there's
 * no user account system, so a browser-local setting is the honest scope.
 */
export function useDailyGoal(): UseDailyGoalResult {
  const [goalMinutes, setGoalMinutesState] = useState<number>(readStoredGoal);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(goalMinutes));
  }, [goalMinutes]);

  const setGoalMinutes = useCallback((minutes: number) => {
    if (Number.isFinite(minutes) && minutes > 0) {
      setGoalMinutesState(Math.round(minutes));
    }
  }, []);

  return { goalMinutes, setGoalMinutes };
}

