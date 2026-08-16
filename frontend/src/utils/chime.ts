/**
 * Plays a short, cheerful three-note chime using the Web Audio API — no
 * external audio file needed. Used to celebrate reaching the daily focus
 * goal. Silently does nothing if the browser has no AudioContext (e.g. some
 * test environments) or if audio is blocked before any user interaction.
 */
export function playCelebrationChime(): void {
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 — a bright major triad
    const noteDuration = 0.18;

    notes.forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;

      const startTime = ctx.currentTime + index * noteDuration;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + noteDuration);

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + noteDuration);
    });

    setTimeout(() => ctx.close(), notes.length * noteDuration * 1000 + 200);
  } catch {
    // Audio is a nice-to-have celebration, never worth crashing the app over.
  }
}
