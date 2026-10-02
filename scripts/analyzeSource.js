import { readFileSync, existsSync } from 'node:fs';

const IMG_SRC = /<img[^>]*\ssrc="([^"]+)"/i;
const CREDIT = /(?:&copy;|©)\s*([^<\r\n]{0,120})/;
const VENUE_BLOCK = /<strong>([^<]{3,120})<\/strong>/;

export function analyze(events) {
  let withDate = 0, noDate = 0, multiOccurrence = 0, singleOccurrence = 0;
  let withImage = 0, withCredit = 0;
  const tagGroupValues = {};
  for (const e of events) {
    const n = Array.isArray(e.timings) ? e.timings.length : 0;
    if (n === 0) noDate += 1;
    else {
      withDate += 1;
      if (n > 1) multiOccurrence += 1;
      else singleOccurrence += 1;
    }
    if (IMG_SRC.test(e.description || '')) withImage += 1;
    if (CREDIT.test(e.html || '')) withCredit += 1;
    for (const g of e.tagGroups || []) {
      (tagGroupValues[g.name] ??= new Set()).add(g.tags);
    }
  }
  return {
    total: events.length,
    noDate,
    withDate,
    multiOccurrence,
    singleOccurrence,
    withImage,
    withoutImage: events.length - withImage,
    withCredit,
    withoutCredit: events.length - withCredit,
    tagGroupValueCounts: Object.fromEntries(
      Object.entries(tagGroupValues).map(([name, set]) => [name, set.size]),
    ),
  };
}

function loadFixture(name) {
  const path = new URL(`../fixtures/${name}.json`, import.meta.url);
  if (!existsSync(path)) throw new Error(`Missing fixture ${name}; run "yarn download" first`);
  return JSON.parse(readFileSync(path, 'utf8'));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const events = loadFixture('events');
  console.log(JSON.stringify(analyze(events), null, 2));
}
