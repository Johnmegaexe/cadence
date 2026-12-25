/**
 * Calendar hand-off for tasks with a due date.
 *
 * Cadence due dates are local calendar days (YYYY-MM-DD), so every event is
 * emitted as an all-day event. All-day ranges are end-exclusive, hence the
 * +1 day on DTEND / the second half of Google's `dates` pair.
 */

import { parseLocalIsoDate, toLocalIsoDate } from './dateUtils';

export interface CalendarEventInput {
  /** Stable task id — becomes the ICS UID so re-imports update, not duplicate. */
  id: string;
  title: string;
  dueDate: string;
  notes?: string | null;
  listName?: string | null;
}

export function addDaysToIso(iso: string, days: number): string | null {
  const parsed = parseLocalIsoDate(iso);
  if (!parsed) return null;
  parsed.setDate(parsed.getDate() + days);
  return toLocalIsoDate(parsed);
}

function compactDate(iso: string): string {
  return iso.replace(/-/g, '');
}

function buildDescription(input: CalendarEventInput): string {
  const parts: string[] = [];
  if (input.notes?.trim()) parts.push(input.notes.trim());
  if (input.listName) parts.push(`List: ${input.listName}`);
  parts.push('Added from Cadence');
  return parts.join('\n\n');
}

/** Escapes per RFC 5545 §3.3.11 (TEXT). */
function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Folds long content lines to the 75-octet limit RFC 5545 §3.1 requires. */
function foldIcsLine(line: string): string {
  if (line.length <= 73) return line;
  const chunks: string[] = [line.slice(0, 73)];
  let rest = line.slice(73);
  while (rest.length > 72) {
    chunks.push(` ${rest.slice(0, 72)}`);
    rest = rest.slice(72);
  }
  if (rest.length > 0) chunks.push(` ${rest}`);
  return chunks.join('\r\n');
}

export function buildGoogleCalendarUrl(input: CalendarEventInput): string | null {
  const end = addDaysToIso(input.dueDate, 1);
  if (!end) return null;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: input.title,
    dates: `${compactDate(input.dueDate)}/${compactDate(end)}`,
    details: buildDescription(input),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildOutlookCalendarUrl(input: CalendarEventInput): string | null {
  const end = addDaysToIso(input.dueDate, 1);
  if (!end) return null;
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: input.title,
    body: buildDescription(input),
    startdt: input.dueDate,
    enddt: end,
    allday: 'true',
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

export function buildIcsContent(input: CalendarEventInput, now: Date = new Date()): string | null {
  const end = addDaysToIso(input.dueDate, 1);
  if (!end) return null;

  const stamp = `${now.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cadence//Tasks//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${input.id}@cadence.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compactDate(input.dueDate)}`,
    `DTEND;VALUE=DATE:${compactDate(end)}`,
    `SUMMARY:${escapeIcsText(input.title)}`,
    `DESCRIPTION:${escapeIcsText(buildDescription(input))}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'TRIGGER:-PT9H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(input.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

/** Slug used for the downloaded .ics filename. */
export function toCalendarFileName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || 'cadence-task'}.ics`;
}

/** Triggers a browser download of the task as an .ics file. */
export function downloadIcsFile(input: CalendarEventInput): boolean {
  const content = buildIcsContent(input);
  if (!content || typeof document === 'undefined') return false;

  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = toCalendarFileName(input.title);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
