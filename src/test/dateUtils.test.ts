import { describe, expect, it } from 'vitest';
import {
  formatDueBadge,
  getMonthMatrix,
  getWeekendIso,
  isDueToday,
  isOverdue,
  toLocalIsoDate,
} from '../lib/dateUtils';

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

  it('resolves the upcoming Saturday, including when today is Saturday', () => {
    // Dec 25 2026 is a Friday → Saturday is the 26th
    expect(getWeekendIso(fixedNow)).toBe('2026-12-26');
    const saturday = new Date(2026, 11, 26, 9, 0, 0);
    expect(getWeekendIso(saturday)).toBe('2026-12-26');
  });

  it('builds a stable 6x7 Sunday-first calendar grid around the month', () => {
    const weeks = getMonthMatrix(2026, 11); // December 2026
    expect(weeks).toHaveLength(6);
    expect(weeks.every((week) => week.length === 7)).toBe(true);

    // Dec 1 2026 is a Tuesday, so the grid starts on Sunday Nov 29
    expect(toLocalIsoDate(weeks[0][0])).toBe('2026-11-29');
    expect(weeks.every((week) => week[0].getDay() === 0)).toBe(true);

    const december = weeks.flat().filter((day) => day.getMonth() === 11);
    expect(december).toHaveLength(31);
  });
});
