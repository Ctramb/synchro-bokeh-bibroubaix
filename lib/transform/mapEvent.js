import {
  EXT_KEY, LOCATION_UID, TYPE_ANIMATION_TO_CATEGORY, TYPE_ANIMATION_TO_CATEGORY_2,
  TYPE_ANIMATION_TO_CATEGORY_NATIVE, CATEGORY_NATIVE_PRIORITY,
  CATEGORIES_SAISIES_DEFAULT, PUBLIC_TO_AGE, ACCES_TO_SUR_INSCRIPTION, TITLE_TO_LABEL,
  TYPE_ANIMATION_TO_LABEL,
} from './constants.js';
import { htmlToShortText, htmlToMarkdown, firstSentence } from './text.js';
import buildTimings from './buildTimings.js';

const IMG_SRC_RE = /<img[^>]+src="([^"]+)"/i;

function tagsFor(event, groupName) {
  return (event.tagGroups || [])
    .filter((tg) => tg.name === groupName)
    .map((tg) => tg.tags);
}

// First <strong>/<b> paragraph naming the room (e.g. "Médiathèque de Roubaix /
// 3e étage - salle Multimédia") is free text, not structured (33 distinct
// forms across 92 events — see G1 finding) and the location is fixed anyway;
// drop it on a heuristic (short, bold-wrapped, mentions the usual venue
// words) rather than parse it.
const VENUE_LINE_RE = /^<p[^>]*>\s*<(?:strong|b)>.*?(?:M[ée]diath[èe]que|Mus[ée]e|Roubaix|salle).*?<\/(?:strong|b)>\s*<\/p>/i;
// The credit author's markup varies per event — plain text, one nested
// <span>, Word/Facebook-pasted multi-level spans, a stray <font> (all seen
// live, G4 QC 2026-12-08) — so match the whole <p>...</p> carrying the ©
// rather than assume a fixed tag depth around the name.
const CREDIT_LINE_RE = /<p[^>]*>(?:(?!<\/p>)[\s\S])*?(?:&copy;|©)(?:(?!<\/p>)[\s\S])*?<\/p>/i;
const IMG_LINE_RE = /^<p[^>]*>\s*<img[^>]+>\s*<\/p>/i;
const CONTACT_BLOCK_RE = /<p[^>]*>\s*<strong>\s*Contact\s*:?\s*<\/strong>[\s\S]*?<\/p>/i;

function extractCredit(html) {
  const m = CREDIT_LINE_RE.exec(html);
  if (!m) return null;
  const text = htmlToShortText(m[0], { maxLength: 200 }).replace(/^(?:&copy;|©)\s*/i, '').trim();
  return text || null;
}

// `description` carries the image on 91/95 live events (G1 finding); on the
// other 4 it is empty and the image is the first <img> in `html` instead
// (found at Step 4 QC, 2026-12-07, event 587 "L'IA et moi") — fall back there.
function extractImage(descriptionField, html) {
  const m = IMG_SRC_RE.exec(descriptionField || '') || IMG_SRC_RE.exec(html || '');
  if (!m) return null;
  // One known source URL contains a raw space (G1 finding) — encode it.
  return m[1].replace(/ /g, '%20');
}

function extractContactBlock(html) {
  const m = CONTACT_BLOCK_RE.exec(html);
  return m ? m[0] : null;
}

// Strip image/credit/venue-line/contact-block, keep the remaining prose for
// short + long description.
function bodyHtml(html, contactBlock) {
  let s = String(html || '');
  if (contactBlock) s = s.replace(contactBlock, '');
  return s
    .split(/\r?\n\r?\n/)
    .filter((para) => !IMG_LINE_RE.test(para) && !CREDIT_LINE_RE.test(para) && !VENUE_LINE_RE.test(para))
    .join('\n\n');
}

function mapCategories(event) {
  const ids = new Set();
  for (const tag of tagsFor(event, "Type d'animation")) {
    const id = TYPE_ANIMATION_TO_CATEGORY[tag];
    if (id) ids.add(id);
  }
  return [...ids];
}

// Returns the bucket's slug (e.g. 'rencontres'), not a write-ready id — the
// write API wants this agenda's numeric option id, resolved in sync.js from
// CATEGORY_NATIVE_TO_ID_BY_AGENDA once it knows which agenda it is writing to
// (same mechanism as `label`/LABEL_SLUG_TO_ID_BY_AGENDA below).
function mapCategoryNative(event) {
  const buckets = new Set();
  for (const tag of tagsFor(event, "Type d'animation")) {
    const bucket = TYPE_ANIMATION_TO_CATEGORY_NATIVE[tag];
    if (bucket) buckets.add(bucket);
  }
  for (const bucket of CATEGORY_NATIVE_PRIORITY) {
    if (buckets.has(bucket)) return bucket;
  }
  return undefined;
}

// RESERVED — not called from mapEvent below. categories-metropolitaines-2
// stays display:false until the client confirms the MEL network switch; this
// exists so the mapping is tested and ready, without writing to the field.
export function mapCategories2(event) {
  const ids = new Set();
  for (const tag of tagsFor(event, "Type d'animation")) {
    const id = TYPE_ANIMATION_TO_CATEGORY_2[tag];
    if (id) ids.add(id);
  }
  return [...ids];
}

// Union of Public tags: widest [min, max] across the event's tags
// ("Tous publics" is itself an explicit 0-99 bucket, see PUBLIC_TO_AGE).
function mapAge(event) {
  const tags = tagsFor(event, 'Public');
  if (!tags.length) return null;
  let min = null;
  let max = null;
  for (const tag of tags) {
    const bucket = PUBLIC_TO_AGE[tag];
    if (!bucket) continue;
    if (bucket.min != null) min = min == null ? bucket.min : Math.min(min, bucket.min);
    if (bucket.max != null) max = max == null ? bucket.max : Math.max(max, bucket.max);
  }
  if (min == null && max == null) return null;
  return { min, max };
}

// Any "Sur inscription" tag wins (conservative: assume inscription required
// over free entry if both are somehow present).
function mapSurInscription(event) {
  const tags = tagsFor(event, 'Accès');
  if (!tags.length) return undefined;
  if (tags.some((t) => ACCES_TO_SUR_INSCRIPTION[t] === true)) return true;
  if (tags.some((t) => ACCES_TO_SUR_INSCRIPTION[t] === false)) return false;
  return undefined;
}

function mapLabel(event) {
  const values = new Set(TITLE_TO_LABEL.filter(({ re }) => re.test(event.title)).map(({ value }) => value));
  for (const tag of tagsFor(event, "Type d'animation")) {
    const value = TYPE_ANIMATION_TO_LABEL[tag];
    if (value) values.add(value);
  }
  return values.size ? [...values] : undefined;
}

export default function mapEvent(event, { lang = 'fr' } = {}) {
  const oa = {};
  const html = event.html || '';
  const contactBlock = extractContactBlock(html);
  const prose = bodyHtml(html, contactBlock);

  oa.title = { [lang]: htmlToShortText(event.title, { maxLength: 140 }) };
  // Client feedback (G4, 2026-12-08): a 200-char window often lands mid-sentence
  // ("... au programme de ces…") — the first full sentence reads cleanly even
  // when shorter, and 200 stays as a safety cap for sentence-less prose (lists).
  oa.description = { [lang]: firstSentence(htmlToShortText(prose), { maxLength: 200 }) };
  oa.longDescription = { [lang]: htmlToMarkdown(prose, { maxLength: 10000 }) };

  const credit = extractCredit(html);
  if (credit) oa.imageCredits = credit;

  const imageUrl = extractImage(event.description, html);
  if (imageUrl) oa._imageUrl = imageUrl;

  const { timings, warnings } = buildTimings(
    { occurrences: (event.timings || []).map((t) => ({ start: t.start, end: t.end })) },
    { defaultDurationS: 7200 },
  );
  oa.timings = timings;
  oa.timezone = 'Europe/Paris';

  oa.attendanceMode = 1; // onsite, always — mono-site agenda
  oa.locationUid = LOCATION_UID;

  const categories = mapCategories(event);
  if (categories.length) oa['categories-metropolitaines'] = categories;
  oa['categories-saisies'] = CATEGORIES_SAISIES_DEFAULT;

  const categoryNative = mapCategoryNative(event);
  if (categoryNative) oa.categories = categoryNative;

  const age = mapAge(event);
  if (age) oa.age = age;

  const surInscription = mapSurInscription(event);
  if (surInscription !== undefined) oa['sur-inscription'] = surInscription;

  // Client decision (thread 2026-12-07): the only registration channel the
  // client wants is the event's page on the library portal, which Bokeh does
  // not expose (no URL field in the feed, site behind an anti-bot wall) — so
  // `registration` stays empty until that URL becomes available, rather than
  // falling back to the email/phone extracted from the Contact block.

  const label = mapLabel(event);
  if (label) oa.label = label;

  return {
    extId: { key: EXT_KEY, value: String(event.uid) },
    oa,
    location: null, // fixed LOCATION_UID set directly above; nothing to upsert
    transform: { warnings, imageMissing: !imageUrl, creditMissing: !credit },
  };
}
