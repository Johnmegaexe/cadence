import { describe, expect, it } from 'vitest';
import { parseSmartTaskInput } from '../lib/smartParse';

describe('parseSmartTaskInput', () => {
  const fixedNow = new Date(2026, 11, 25, 10, 0, 0); // Dec 25, 2026 local

  it('extracts today and high priority tokens cleanly', () => {
    const res = parseSmartTaskInput('Ship launch deck today !high', fixedNow);
    expect(res.cleanTitle).toBe('Ship launch deck');
    expect(res.dueDate).toBe('2026-12-25');
    expect(res.dueDateLabel).toBe('Today');
    expect(res.priority).toBe('high');
  });

  it('extracts tomorrow and medium priority shorthand', () => {
    const res = parseSmartTaskInput('Review pull request tmrw !med', fixedNow);
    expect(res.cleanTitle).toBe('Review pull request');
    expect(res.dueDate).toBe('2026-12-26');
    expect(res.priority).toBe('medium');
  });

  it('extracts next week and low priority', () => {
    const res = parseSmartTaskInput('Plan sprint retro next week !low', fixedNow);
    expect(res.cleanTitle).toBe('Plan sprint retro');
    expect(res.dueDate).toBe('2027-01-01');
    expect(res.priority).toBe('low');
  });

  it('preserves plain task text with no tokens', () => {
    const res = parseSmartTaskInput('Buy specialty coffee beans', fixedNow);
    expect(res.cleanTitle).toBe('Buy specialty coffee beans');
    expect(res.dueDate).toBeNull();
    expect(res.priority).toBeNull();
  });

  it('keeps raw text if stripping tokens would produce an empty title', () => {
    const res = parseSmartTaskInput('today !high', fixedNow);
    expect(res.cleanTitle).toBe('today !high');
    expect(res.dueDate).toBeNull();
    expect(res.priority).toBeNull();
  });
});
