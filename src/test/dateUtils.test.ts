import { describe, expect, it } from 'vitest';
import { formatDueBadge, isDueToday, isOverdue } from '../lib/dateUtils';

describe('dateUtils', () => {
  const fixedNow = new Date(2026, 11, 25, 14, 0, 0); // Dec 25, 2026

  it('flags past dates as overdue when task is open', () => {
    expect(isOverdue('2026-12-24', false, fixedNow)).toBe(true);
    expect(isOverdue('2026-12-20', false, fixedNow)).toBe(true);
  });

  it('does NOT flag past dates as overdue when task is completed', () => {
    expect(isOverdue('2026-12-20', true, fixedNow)).toBe(false);
  });

  it('identifies due today accurately', () => {
    expect(isDueToday('2026-12-25', fixedNow)).toBe(true);
    expect(isDueToday('2026-12-26', fixedNow)).toBe(false);
    expect(isOverdue('2026-12-25', false, fixedNow)).toBe(false);
  });

  it('formats badges for overdue, today, tomorrow, and done', () => {
    expect(formatDueBadge('2026-12-23', false, fixedNow)?.tone).toBe('overdue');
    expect(formatDueBadge('2026-12-25', false, fixedNow)?.label).toBe('Today');
    expect(formatDueBadge('2026-12-26', false, fixedNow)?.label).toBe('Tomorrow');
    expect(formatDueBadge('2026-12-23', true, fixedNow)?.tone).toBe('done');
  });
});
