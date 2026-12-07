import { describe, it, expect, vi } from 'vitest';
import { runSync } from './syncCore.js';

function fakeOA() {
  return {
    upsertLocation: vi.fn(async () => 'loc-uid'),
    upsertEvent: vi.fn(async () => ({ uid: 1 })),
    removeEvent: vi.fn(async () => {}),
    listSynced: vi.fn(async () => []),
  };
}

const DATED = {
  uid: 420,
  title: 'Atelier vélo',
  html: '<p>Un atelier de réparation.</p>',
  description: '',
  tagGroups: [{ uid: '9', name: "Type d'animation", tags: 'Atelier' }],
  timings: [{ start: '2026-10-16T08:00:00+02:00', end: '2026-10-16T10:00:00+02:00' }],
};

const NO_DATE = {
  uid: 421,
  title: 'Activité permanente',
  html: '<p>Toujours disponible.</p>',
  description: '',
  tagGroups: [],
  timings: [],
};

const SOURCE = { events: [DATED, NO_DATE] };

describe('runSync', () => {
  it('excludes events with no date info and upserts the rest', async () => {
    const oa = fakeOA();
    const stats = await runSync({ source: SOURCE, oa, state: {}, agendaUID: '42', options: {} });
    expect(stats.excluded).toBe(1);
    expect(stats.created).toBe(1);
    expect(oa.upsertEvent).toHaveBeenCalledTimes(1);
    // mono-site: no location upsert, locationUid is set directly on the payload
    expect(oa.upsertLocation).not.toHaveBeenCalled();
  });

  it('dry-run performs no writes', async () => {
    const oa = fakeOA();
    const stats = await runSync({ source: SOURCE, oa, state: {}, agendaUID: '42', options: { dryRun: true } });
    expect(oa.upsertEvent).not.toHaveBeenCalled();
    expect(stats.created).toBe(1);
  });

  it('skips unchanged events on a second run (stateful)', async () => {
    const oa = fakeOA();
    const state = {};
    await runSync({ source: SOURCE, oa, state, agendaUID: '42', options: {} });
    const stats2 = await runSync({ source: SOURCE, oa, state, agendaUID: '42', options: {} });
    expect(stats2.unchanged).toBe(1);
    expect(stats2.created).toBe(0);
  });

  it('reconciles deletions read back from OA', async () => {
    const oa = fakeOA();
    oa.listSynced = vi.fn(async () => [{ extId: { key: 'bokeh', value: 'gone' } }]);
    const stats = await runSync({ source: SOURCE, oa, state: {}, agendaUID: '42', options: {} });
    expect(oa.removeEvent).toHaveBeenCalledWith('gone');
    expect(stats.deleted).toBe(1);
  });

  it('dry-run does not remove events or mutate the registry on the delete path', async () => {
    const oa = fakeOA();
    oa.listSynced = vi.fn(async () => [{ extId: { key: 'bokeh', value: 'gone' } }]);
    const state = { 42: { events: { gone: 'oldhash' }, locations: {} } };
    const stats = await runSync({ source: SOURCE, oa, state, agendaUID: '42', options: { dryRun: true } });
    expect(oa.removeEvent).not.toHaveBeenCalled();
    expect(state[42].events.gone).toBe('oldhash');
    expect(stats.deleted).toBe(1);
  });
});
