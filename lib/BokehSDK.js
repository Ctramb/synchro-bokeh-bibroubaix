// Bokeh AFI source client — Médiathèque de Roubaix.
// The feed is a single unauthenticated JSON array. It emits one row PER
// OCCURRENCE of a recurring event, not one row per event: an event with N
// dates appears N times, and every one of those N rows carries the full,
// byte-identical `timings` array (verified against a live fetch on
// 2026-10-02 — all 92 unique `uid`s had zero variation across their
// duplicate rows). So "dedupe by uid" is the whole merge step here; there is
// no cross-record signature grouping to do (contrast lib/transform/mergeEvents.js,
// which Albi needs because its recurrence comes in as N separate records that
// don't repeat each other's content).

export function createBokehSDK({ base }) {
  if (!base) throw new Error('BOKEH_API_BASE is required');

  async function fetchRaw() {
    const res = await fetch(base);
    if (!res.ok) throw new Error(`Bokeh fetch failed ${res.status} for ${base}`);
    return res.json();
  }

  function dedupeByUid(rows) {
    const byUid = new Map();
    for (const row of rows) {
      if (!byUid.has(row.uid)) byUid.set(row.uid, row);
    }
    return [...byUid.values()];
  }

  async function loadAll() {
    const rows = await fetchRaw();
    const events = dedupeByUid(rows);
    return { events };
  }

  return { fetchRaw, loadAll };
}
