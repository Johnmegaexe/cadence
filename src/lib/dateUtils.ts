/**
 * Timezone-safe local calendar date utilities for YYYY-MM-DD strings.
 * Avoids `new Date('YYYY-MM-DD')` UTC midnight parsing bugs.
 */

export function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIso(now: Date = new Date()): string {
  return toLocalIsoDate(now);
}

export function getTomorrowIso(now: Date = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return toLocalIsoDate(d);
}

export function getNextWeekIso(now: Date = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
  return toLocalIsoDate(d);
}

/** Upcoming Saturday (today if it already is Saturday). */
export function getWeekendIso(now: Date = new Date()): string {
  const daysUntilSaturday = (6 - now.getDay() + 7) % 7;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSaturday);
  return toLocalIsoDate(d);
}

/**
 * Six Sunday-first weeks covering `month`, padded with adjacent-month days so
 * the calendar grid never reflows between months.
 */
export function getMonthMatrix(year: number, month: number): Date[][] {
  const firstOfMonth = new Date(year, month, 1);
  const start = new Date(year, month, 1 - firstOfMonth.getDay());
  const weeks: Date[][] = [];
  for (let week = 0; week < 6; week += 1) {
    const days: Date[] = [];
    for (let day = 0; day < 7; day += 1) {
      days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + week * 7 + day));
    }
    weeks.push(days);
  }
  return weeks;
}

export function formatLongDate(iso: string | null): string | null {
  if (!iso) return null;
  const parsed = parseLocalIsoDate(iso);
  if (!parsed) return null;
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

/** Human timestamp for created / updated / completed metadata. */
export function formatTimestamp(value: string | null): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}

export function parseLocalIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(year, month, day);
  if (d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== day) return null;
  return d;
}

export function getDayDiffFromToday(iso: string, now: Date = new Date()): number | null {
  const target = parseLocalIsoDate(iso);
  if (!target) return null;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - todayStart.getTime();
  return Math.round(diffMs / 86_400_000);
}

export function isOverdue(dueDate: string | null, isDone: boolean, now: Date = new Date()): boolean {
  if (!dueDate || isDone) return false;
  const diff = getDayDiffFromToday(dueDate, now);
  return diff !== null && diff < 0;
}

export function isDueToday(dueDate: string | null, now: Date = new Date()): boolean {
  if (!dueDate) return false;
  return getDayDiffFromToday(dueDate, now) === 0;
}

export interface DueBadgeInfo {
  label: string;
  tone: 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'done';
}

export function formatDueBadge(
  dueDate: string | null,
  isDone: boolean,
  now: Date = new Date(),
): DueBadgeInfo | null {
  if (!dueDate) return null;
  const parsed = parseLocalIsoDate(dueDate);
  if (!parsed) return null;

  const diff = getDayDiffFromToday(dueDate, now);
  if (diff === null) return null;

  const shortFmt = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    ...(parsed.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  });

  if (isDone) {
    return { label: shortFmt.format(parsed), tone: 'done' };
  }

  if (diff < -1) {
    return { label: `${Math.abs(diff)}d overdue`, tone: 'overdue' };
  }
  if (diff === -1) {
    return { label: 'Overdue · Yesterday', tone: 'overdue' };
  }
  if (diff === 0) {
    return { label: 'Today', tone: 'today' };
  }
  if (diff === 1) {
    return { label: 'Tomorrow', tone: 'tomorrow' };
  }
  return { label: shortFmt.format(parsed), tone: 'upcoming' };
}
