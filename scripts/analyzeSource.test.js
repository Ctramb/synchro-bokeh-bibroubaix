import { describe, it, expect } from 'vitest';
import { analyze } from './analyzeSource.js';

const events = [
  {
    uid: 1,
    description: '<img src="https://x/a.jpg" />',
    html: '<p><img src="https://x/a.jpg" /></p><p>&copy; Credit</p>',
    tagGroups: [{ name: "Type d'animation", tags: 'Atelier' }],
    timings: [{ start: '2026-10-16T08:00:00+02:00', end: '2026-10-16T10:00:00+02:00' }],
  },
  {
    uid: 2,
    description: '',
    html: '<p>No image, no credit.</p>',
    tagGroups: [{ name: "Type d'animation", tags: 'Lecture' }],
    timings: [
      { start: '2026-10-16T08:00:00+02:00', end: '2026-10-16T10:00:00+02:00' },
      { start: '2026-10-23T08:00:00+02:00', end: '2026-10-23T10:00:00+02:00' },
    ],
  },
  {
    uid: 3,
    description: '',
    html: '<p>Permanent activity, no date.</p>',
    tagGroups: [],
    timings: [],
  },
];

describe('analyze', () => {
  it('summarises date, image and credit coverage', () => {
    const r = analyze(events);
    expect(r.total).toBe(3);
    expect(r.withDate).toBe(2);
    expect(r.noDate).toBe(1);
    expect(r.withImage).toBe(1);
    expect(r.withoutImage).toBe(2);
    expect(r.withCredit).toBe(1);
    expect(r.withoutCredit).toBe(2);
  });

  it('counts multi-occurrence events (several timings on one record)', () => {
    const r = analyze(events);
    expect(r.multiOccurrence).toBe(1);
    expect(r.singleOccurrence).toBe(1);
  });

  it('reports distinct tagGroup value counts', () => {
    const r = analyze(events);
    expect(r.tagGroupValueCounts["Type d'animation"]).toBe(2);
  });
});
