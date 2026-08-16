/**
 * Summary statistics shown on the home page and dashboard.
 * All of these come from real backend data once Phase 17 (Backend API) lands —
 * for now the home page only ever shows the empty state, since no sessions exist yet.
 */
export interface HomeStats {
  todayStudySeconds: number;
  averageFocusScore: number | null;
  currentStreakDays: number;
}
