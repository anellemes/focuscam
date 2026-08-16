import { describe, expect, it } from 'vitest';
import { formatDuration, formatFocusScore } from './format';

describe('formatDuration', () => {
  it('formats minutes only when under an hour', () => {
    expect(formatDuration(42 * 60)).toBe('42 min');
  });

  it('formats hours and minutes', () => {
    expect(formatDuration(102 * 60)).toBe('1h 42m');
  });

  it('omits minutes when they round to zero', () => {
    expect(formatDuration(60 * 60)).toBe('1h');
  });
});

describe('formatFocusScore', () => {
  it('rounds to the nearest whole percent', () => {
    expect(formatFocusScore(85.8)).toBe('86%');
  });

  it('handles 0 and 100', () => {
    expect(formatFocusScore(0)).toBe('0%');
    expect(formatFocusScore(100)).toBe('100%');
  });
});
