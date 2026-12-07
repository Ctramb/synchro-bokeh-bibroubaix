import { describe, it, expect } from 'vitest';
import { makeEventFilter } from './filter.js';

describe('makeEventFilter', () => {
  const keep = makeEventFilter();

  it('keeps events that carry at least one timing', () => {
    expect(keep({ uid: 1, timings: [{ start: '2026-01-01T10:00:00+01:00', end: '2026-01-01T11:00:00+01:00' }] })).toBe(true);
  });

  it('excludes events with no timings (permanent / to-be-scheduled activities)', () => {
    expect(keep({ uid: 2, timings: [] })).toBe(false);
    expect(keep({ uid: 3 })).toBe(false);
  });
});
