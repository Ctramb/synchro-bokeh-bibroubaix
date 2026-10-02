import { mkdirSync, writeFileSync } from 'node:fs';
import { createSourceSDK } from '../lib/SourceSDK.js';

const sdk = createSourceSDK({ base: process.env.BOKEH_API_BASE });
const dir = new URL('../fixtures/', import.meta.url);
mkdirSync(dir, { recursive: true });

const raw = await sdk.fetchRaw();
writeFileSync(new URL('events.raw.json', dir), JSON.stringify(raw, null, 2));
console.log(`saved fixtures/events.raw.json (${raw.length} rows, as returned by the source)`);

const { events } = await sdk.loadAll();
writeFileSync(new URL('events.json', dir), JSON.stringify(events, null, 2));
console.log(`saved fixtures/events.json (${events.length} unique events, deduped by uid)`);
