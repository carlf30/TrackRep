import { describe, expect, it, vi } from 'vitest';
import { computeStreaks, getDailyTip, normalizeGoal } from './common.js';

describe('normalizeGoal', () => {
  it('normalizes casing and whitespace', () => {
    expect(normalizeGoal('  Gain Muscle  ')).toBe('gain muscle');
  });
});

describe('getDailyTip', () => {
  it('returns a goal-specific tip when the goal matches', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-08T12:00:00'));
    expect(getDailyTip('Gain Muscle')).toMatch(/muscle|strength|growth|recovery/i);
    vi.useRealTimers();
  });
});

describe('computeStreaks', () => {
  it('computes current and best streaks from unique workout dates', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-08T12:00:00'));

    const result = computeStreaks([
      { date: '2026-04-05' },
      { date: '2026-04-06' },
      { date: '2026-04-06' },
      { date: '2026-04-07' },
    ]);

    expect(result.currentStreak).toBe(3);
    expect(result.bestStreak).toBe(3);
    vi.useRealTimers();
  });
});
