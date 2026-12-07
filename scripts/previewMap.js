// Step-2 eyeball tool: run mapEvent over a few fixture events and print the
// resulting OA payload. No network, no writes. Not part of the pipeline.
import { readFileSync } from 'node:fs';
import mapEvent from '../lib/transform/mapEvent.js';
import { makeEventFilter } from '../lib/transform/filter.js';

const events = JSON.parse(readFileSync(new URL('../fixtures/events.json', import.meta.url)));
const keep = makeEventFilter();
const dated = events.filter(keep);

const uids = process.argv.slice(2);
const sample = uids.length
  ? dated.filter((e) => uids.includes(String(e.uid)))
  : dated.slice(0, 5);

for (const e of sample) {
  const { extId, oa, transform } = mapEvent(e);
  console.log(`\n=== uid ${e.uid} ===`);
  console.log(JSON.stringify({ extId, oa, transform }, null, 2));
}
