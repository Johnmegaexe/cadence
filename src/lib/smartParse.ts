import type { Priority } from '../types/domain';
import { getNextWeekIso, getTodayIso, getTomorrowIso } from './dateUtils';

export interface SmartParseResult {
  cleanTitle: string;
  dueDate: string | null;
  dueDateLabel: string | null;
  priority: Priority | null;
  matchedTokens: string[];
}

/**
 * Lightweight natural-language quick-capture parser.
 * Detects trailing/standalone tokens like:
 *   - `today`, `tomorrow`, `next week`
 *   - `!high`, `!urgent`, `!p1`, `!medium`, `!med`, `!p2`, `!low`, `!p3`
 */
export function parseSmartTaskInput(raw: string, now: Date = new Date()): SmartParseResult {
  let working = raw;
  let dueDate: string | null = null;
  let dueDateLabel: string | null = null;
  let priority: Priority | null = null;
  const matchedTokens: string[] = [];

  // Priority extraction
  const priorityRules: Array<{ regex: RegExp; value: Priority }> = [
    { regex: /(^|\s)(!(?:high|urgent|p1))(?=\s|$)/i, value: 'high' },
    { regex: /(^|\s)(!(?:medium|med|p2))(?=\s|$)/i, value: 'medium' },
    { regex: /(^|\s)(!(?:low|p3))(?=\s|$)/i, value: 'low' },
  ];

  for (const rule of priorityRules) {
    const match = working.match(rule.regex);
    if (match) {
      priority = rule.value;
      matchedTokens.push(match[2]);
      working = working.replace(rule.regex, '$1');
      break;
    }
  }

  // Date extraction (check longer phrase first)
  const dateRules: Array<{ regex: RegExp; getValue: () => string; label: string }> = [
    { regex: /(^|\s)(next\s+week)(?=\s|$)/i, getValue: () => getNextWeekIso(now), label: 'Next week' },
    { regex: /(^|\s)(tomorrow|tmrw)(?=\s|$)/i, getValue: () => getTomorrowIso(now), label: 'Tomorrow' },
    { regex: /(^|\s)(today)(?=\s|$)/i, getValue: () => getTodayIso(now), label: 'Today' },
  ];

  for (const rule of dateRules) {
    const match = working.match(rule.regex);
    if (match) {
      dueDate = rule.getValue();
      dueDateLabel = rule.label;
      matchedTokens.push(match[2]);
      working = working.replace(rule.regex, '$1');
      break;
    }
  }

  const cleanTitle = working.replace(/\s+/g, ' ').trim();

  // If stripping tokens leaves an empty title, keep the raw string intact
  if (!cleanTitle) {
    return {
      cleanTitle: raw.trim(),
      dueDate: null,
      dueDateLabel: null,
      priority: null,
      matchedTokens: [],
    };
  }

  return {
    cleanTitle,
    dueDate,
    dueDateLabel,
    priority,
    matchedTokens,
  };
}
