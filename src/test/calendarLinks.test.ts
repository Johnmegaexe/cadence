import { describe, expect, it } from 'vitest';
import {
  addDaysToIso,
  buildGoogleCalendarUrl,
  buildIcsContent,
  buildOutlookCalendarUrl,
  toCalendarFileName,
} from '../lib/calendarLinks';

const task = {
  id: '30000000-0000-4000-8000-000000000001',
  title: 'Ship my to do',
  dueDate: '2026-12-26',
  notes: 'Line one;\nLine two, with a comma',
  listName: 'My Tasks',
};

describe('calendarLinks', () => {
  it('rolls dates over month boundaries', () => {
    expect(addDaysToIso('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysToIso('not-a-date', 1)).toBeNull();
  });

  it('builds an end-exclusive all-day Google Calendar link', () => {
    const url = buildGoogleCalendarUrl(task);
    expect(url).toContain('calendar.google.com');
    const params = new URL(url!).searchParams;
    expect(params.get('action')).toBe('TEMPLATE');
    expect(params.get('text')).toBe('Ship my to do');
    expect(params.get('dates')).toBe('20261226/20261227');
    expect(params.get('details')).toContain('List: My Tasks');
  });

  it('builds an Outlook deep link flagged as all-day', () => {
    const params = new URL(buildOutlookCalendarUrl(task)!).searchParams;
    expect(params.get('subject')).toBe('Ship my to do');
    expect(params.get('startdt')).toBe('2026-12-26');
    expect(params.get('enddt')).toBe('2026-12-27');
    expect(params.get('allday')).toBe('true');
  });

  it('emits a valid ICS payload with CRLF endings and escaped text', () => {
    const ics = buildIcsContent(task, new Date(Date.UTC(2026, 11, 25, 12, 0, 0)))!;

    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    expect(ics).toContain('DTSTART;VALUE=DATE:20261226');
    expect(ics).toContain('DTEND;VALUE=DATE:20261227');
    expect(ics).toContain(`UID:${task.id}@cadence.app`);
    expect(ics).toContain('DTSTAMP:20261225T120000Z');

    // RFC 5545 TEXT escaping: ';' ',' and newlines
    expect(ics).toContain('Line one\\;\\nLine two\\, with a comma');

    // Every content line must respect the 75-octet fold limit
    const overlong = ics.split('\r\n').filter((line) => line.length > 75);
    expect(overlong).toEqual([]);
  });

  it('returns null when the due date is unparseable', () => {
    expect(buildIcsContent({ ...task, dueDate: '26/12/2026' })).toBeNull();
    expect(buildGoogleCalendarUrl({ ...task, dueDate: '' })).toBeNull();
  });

  it('slugifies the download filename', () => {
    expect(toCalendarFileName('Ship my to do!')).toBe('ship-my-to-do.ics');
    expect(toCalendarFileName('***')).toBe('cadence-task.ics');
  });
});
