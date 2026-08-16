/** Formats a duration in seconds as "1h 42m" or "42 min". */
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.round((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes} min`;
}

/** Formats a 0-100 focus score as a rounded percentage string, e.g. "86%". */
export function formatFocusScore(score: number): string {
  return `${Math.round(score)}%`;
}
