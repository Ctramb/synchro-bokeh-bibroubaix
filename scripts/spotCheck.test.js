import { describe, it, expect } from 'vitest';
import {
  buildCandidates, tagTraits, buildSample, reconcile, buildComparison, renderReport,
} from './spotCheck.js';

const timed = (uid, { start, tags = [], html = '<p>Un contenu simple.</p>' }) => ({
  uid,
  title: `Événement ${uid}`,
  description: '<img src="https://example.org/img.jpg" />',
  html,
  tagGroups: tags.map((t, i) => ({ uid: String(i), name: t.name, tags: t.tags })),
  timings: [{ start, end: start.replace('T10:00', 'T12:00') }],
});

const events = [
  // multi-occurrence, no credit line -> no-credit
  { ...timed('a1', { start: '2026-09-01T10:00:00+02:00', tags: [{ name: "Type d'animation", tags: 'Atelier' }] }),
    html: '<p>Un atelier sans credit ni contact.</p>',
    timings: [
      { start: '2026-09-01T10:00:00+02:00', end: '2026-09-01T12:00:00+02:00' },
      { start: '2026-09-08T10:00:00+02:00', end: '2026-09-08T12:00:00+02:00' },
    ] },
  // image + credit + contact + mapped category + age + sur-inscription
  { ...timed('b1', {
    start: '2026-09-05T20:00:00+02:00',
    tags: [{ name: "Type d'animation", tags: 'Concert' }, { name: 'Public', tags: 'Adultes' }, { name: 'Accès', tags: 'Gratuit - Sur inscription' }],
    html: '<p><img src="https://example.org/img.jpg" /></p><p>&copy; Photographe</p>'
      + '<p>Du son pour tous.</p>'
      + '<p><strong>Contact :</strong>&nbsp;<cite>a / contact@example.org / 03.20.66.45.00</cite></p>',
  }) },
  // no date -> excluded
  { uid: 'c1', title: 'Permanent', description: '', html: '<p>Permanent.</p>', tagGroups: [], timings: [] },
  // unmapped Type d'animation value (not in TYPE_ANIMATION_TO_CATEGORY at all)
  { ...timed('d1', { start: '2026-09-10T08:00:00+02:00', tags: [{ name: "Type d'animation", tags: 'Valeur inconnue' }] }) },
];

const source = { events };

describe('buildCandidates', () => {
  it('filters out dateless events, keeps the rest', () => {
    const out = buildCandidates(source);
    expect(out.sourceTotal).toBe(4);
    expect(out.excluded).toBe(1); // c1
    expect(out.skipped).toBe(0);
    expect(out.candidates.map((c) => c.mapped.extId.value).sort()).toEqual(['a1', 'b1', 'd1']);
  });
});

describe('tagTraits', () => {
  const byId = Object.fromEntries(buildCandidates(source).candidates.map((c) => [c.mapped.extId.value, c]));

  it('tags the multi-occurrence event with no credit', () => {
    const traits = tagTraits(byId.a1);
    expect(traits).toContain('multi-occurrence');
    expect(traits).toContain('no-credit');
  });

  it('tags the fully-populated event', () => {
    const traits = tagTraits(byId.b1);
    expect(traits).toContain('image');
    expect(traits).toContain('has-credit');
    expect(traits).toContain('has-age');
    expect(traits).toContain('has-sur-inscription');
  });

  it('flags an unmapped "Type d\'animation" value', () => {
    expect(tagTraits(byId.d1)).toContain('unmapped-type-danimation');
  });
});

describe('buildSample', () => {
  const { candidates } = buildCandidates(source);

  it('respects the size cap and has no duplicates', () => {
    const sample = buildSample(candidates, { size: 2 });
    expect(sample).toHaveLength(2);
    expect(new Set(sample).size).toBe(sample.length);
  });
});

describe('reconcile', () => {
  it('reports counts and both directions of set mismatch', () => {
    const counts = {
      sourceTotal: 4, mergedCount: 4, excluded: 1, skipped: 0,
      candidates: [{ mapped: { extId: { value: 'a1' } } }, { mapped: { extId: { value: 'b1' } } }],
    };
    const published = [{ extId: { value: 'a1' } }, { extId: { value: 'zzz' } }];
    const r = reconcile(counts, published);
    expect(r.expectedPublished).toBe(2);
    expect(r.actuallyPublished).toBe(2);
    expect(r.missingOnOA).toEqual(['b1']);
    expect(r.unexpectedOnOA).toEqual(['zzz']);
  });
});

describe('buildComparison', () => {
  const local = {
    mapped: {
      oa: {
        title: { fr: 'Grand concert' }, description: { fr: 'Du son.' }, longDescription: { fr: 'Du son pour tous.' },
        timings: [{ begin: '2026-09-05T18:00:00.000Z', end: '2026-09-05T20:00:00.000Z' }],
        registration: [{ type: 'email', value: 'contact@example.org' }],
        _imageUrl: 'https://example.org/img.jpg',
        imageCredits: 'Photographe',
        locationUid: 12012029,
        'categories-metropolitaines': [17],
      },
    },
  };

  it('pairs local and published values field by field', () => {
    const published = {
      title: { fr: 'Grand concert' },
      timings: [{ begin: '2026-09-05T18:00:00.000Z', end: '2026-09-05T20:00:00.000Z' }],
      location: { uid: 12012029 },
      image: { filename: 'img.jpg' },
      imageCredits: 'Photographe',
      registration: [{ type: 'email', value: 'contact@example.org' }],
      'categories-metropolitaines': [17],
    };
    const rows = buildComparison(local, published);
    const get = (f) => rows.find((r) => r.field === f);
    expect(get('title')).toEqual({ field: 'title', local: 'Grand concert', published: 'Grand concert' });
    expect(get('timings (count)').published).toBe('1');
    expect(get('locationUid').published).toBe('12012029');
    expect(get('categories-metropolitaines').published).toBe('17');
    expect(get('image').published).toBe('img.jpg');
  });

  it('renders missing published values as em-dashes', () => {
    const rows = buildComparison(local, undefined);
    expect(rows.find((r) => r.field === 'title').published).toBe('—');
  });
});

describe('renderReport', () => {
  it('emits the reconciliation table, warnings, and per-event verdict blocks', () => {
    const md = renderReport({
      agendaUID: '42866895',
      baseline: 'test baseline',
      recon: {
        sourceRecords: 4, mergedEvents: 4, excludedByFilter: 1, skippedUnmappable: 0,
        expectedPublished: 3, actuallyPublished: 2, missingOnOA: ['b1'], unexpectedOnOA: [],
      },
      sections: [
        {
          extId: 'a1', uid: 9, title: 'Atelier', traits: ['multi-occurrence'],
          publishedUrl: 'https://openagenda.com/x/events/y', sourceUrl: null,
          rows: [{ field: 'title', local: 'Atelier', published: 'Atelier' }],
        },
        { extId: 'b1', title: 'Concert', traits: ['image'], publishedUrl: null, sourceUrl: null, rows: null },
      ],
      generatedAt: '2026-10-02T00:00:00.000Z',
    });
    expect(md).toContain('## Reconciliation');
    expect(md).toContain('| **expected published** | **3** |');
    expect(md).toContain('expected but missing on OA: `b1`');
    expect(md).toContain('### 1. `a1` — Atelier');
    expect(md).toContain('| title | Atelier | Atelier |');
    expect(md).toContain('Not found in the published read-back');
    expect((md.match(/Verdict: \[ \] OK/g) || []).length).toBe(2);
  });
});
