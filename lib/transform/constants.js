export const EXT_KEY = 'bokeh';

// Mono-site agenda: every event is at the médiathèque, on the existing
// curated OA location (confirmed by Cécile, thread 2026-09-30). Set directly
// as `locationUid` in mapEvent — no per-event location resolution/upsert.
export const LOCATION_UID = 12012029;

// --- Additional-field mapping (Step 2 correspondence) -------------------------
// Read live from agenda 42866895's event-form schema (`yarn dumpSchema`,
// 2026-10-02). Two fields matter:
//  - `categories-metropolitaines` (REQUIRED, checkbox, 24 options) — the
//    Métropole Européenne de Lille network's primary category taxonomy.
//    Source's "Type d'animation" tagGroup (20 distinct values, present on
//    92/92 events, sometimes >1 per event) maps onto it below.
//  - `categories-metropolitaines-2` (checkbox, 12 broader options) — schema
//    says `display: false` (not a real form field). CORRECTED 2026-10-29:
//    this is not OA auto-deriving it from `categories-metropolitaines` — the
//    field's `origin` is `null` (the primary field's is `"tags"`), i.e. an
//    independent, currently-inactive taxonomy the MEL network has not
//    switched on yet. We still do not write to it (see
//    TYPE_ANIMATION_TO_CATEGORY_2 below, reserved/unwired until the client
//    confirms the network has switched).
//  - `categories-saisies` (radio, default 1394 "Catégories 2017") — every
//    live event already carries 1394. We send the same default; it is not a
//    real choice for this project.
// Source: client's official correspondence table
// ("Bib_Roubaix_-_correspondances_Bokeh_-_OA.ods", sheet "Type d'événement",
// thread 2026-10-02) — confirmed as-is (not a spreadsheet merge overspill):
// 13 of the 23 listed source values fold into the single "Conférence –
// Rencontre" option (7), even where a dedicated option exists (Musique,
// Cinéma/Projection, Spectacle, Danse, Concert) — the client's choice, not a
// mapping gap. 3 listed values (Atelier d'écriture, Club lecture, Danse)
// never occur in the live 20-value sample; kept for forward-compat with the
// source's full tagGroup.
export const TYPE_ANIMATION_TO_CATEGORY = {
  'Atelier': 3,                  // atelier
  'Atelier Zéro déchet': 3,      // atelier — live source casing differs from the .ods ("Déchet")
  'Atelier patrimoine': 3,       // atelier
  'Atelier d’écriture': 3,       // atelier
  'Atelier numérique': 37,       // numerique
  'Jeux vidéo': 37,              // numerique
  'Conte': 15,                   // lecture
  'Lecture': 15,                 // lecture
  'Club lecture': 15,            // lecture
  'Exposition': 12,              // exposition
  'Rencontre': 7,                // conference-rencontre
  'Rencontre patrimoine': 7,     // conference-rencontre
  'Jeu': 7,                      // conference-rencontre
  'Temps fort': 7,               // conference-rencontre
  'Week-end spécial': 7,         // conference-rencontre
  'Journée spéciale': 7,         // conference-rencontre
  'Danse': 7,                    // conference-rencontre
  'Spectacle': 7,                // conference-rencontre
  'Musique': 7,                  // conference-rencontre
  'Projection': 7,               // conference-rencontre
  'Concert': 7,                  // conference-rencontre
  'Conférence': 7,               // conference-rencontre
  'Conférence patrimoine': 7,    // conference-rencontre
};

export const CATEGORIES_SAISIES_DEFAULT = 1394; // "Catégories 2017" — matches every live event

// --- categories-metropolitaines-2: RESERVED, not wired into mapEvent.js -------
// The MEL network is migrating to this broader 12-value taxonomy; the field
// stays `display:false` until the client confirms the network has actually
// switched (thread 2026-10-29). Mapping confirmed by the client as-is,
// including the 3 ambiguous defaults, same day. Do not import/call this from
// mapEvent.js until that confirmation arrives — see mapCategories2 in
// mapEvent.js, exported but unused by mapEvent's output.
export const TYPE_ANIMATION_TO_CATEGORY_2 = {
  'Concert': 'musique-and-concerts',
  'Musique': 'musique-and-concerts',
  'Conférence': 'conferences-and-rencontres',
  'Conférence patrimoine': 'conferences-and-rencontres',
  'Rencontre': 'conferences-and-rencontres',
  'Rencontre patrimoine': 'conferences-and-rencontres',
  'Exposition': 'expositions-and-musees',
  'Projection': 'cinema-and-projections',
  'Spectacle': 'arts-vivants-and-spectacles',
  'Atelier': 'stages-and-ateliers',
  'Atelier numérique': 'stages-and-ateliers',
  'Atelier patrimoine': 'stages-and-ateliers',
  'Atelier Zéro déchet': 'stages-and-ateliers',
  'Jeu': 'stages-and-ateliers',
  'Journée spéciale': 'fetes-and-festivals',
  'Temps fort': 'fetes-and-festivals',
  'Week-end spécial': 'fetes-and-festivals',
  // Ambiguous — no "digital"/"reading" bucket in the new 12-value list,
  // unlike TYPE_ANIMATION_TO_CATEGORY's 24. Defaults proposed and confirmed
  // 2026-10-29.
  'Jeux vidéo': 'stages-and-ateliers',
  'Lecture': 'conferences-and-rencontres',
  'Conte': 'arts-vivants-and-spectacles',
};

// --- `categories` (native agenda field, radio, 6 options) ---------------------
// NEW 2026-12-08: added to the PROD schema by the client herself (thread:
// "oubli de ma part, maintenant la prod a ce champ") — she had modelled it on
// the test agenda back at intake but never added it to prod, which is why the
// 2026-12-07 QC read it as a test-only cosmetic field out of scope. It is in
// fact the "OA (réseau bib MEL)" column of the client's official
// correspondence table (.ods, sheet "Type d'événement") — re-downloaded and
// re-parsed 2026-12-08 to build this table, NOT the same grouping as
// TYPE_ANIMATION_TO_CATEGORY's "Conférence – Rencontre" catch-all: this
// column splits that 13-value group into two narrower buckets, "Rencontres"
// vs "Conférences".
export const TYPE_ANIMATION_TO_CATEGORY_NATIVE = {
  'Atelier': 'ateliers',
  'Atelier Zéro déchet': 'ateliers',
  'Atelier patrimoine': 'ateliers',
  'Atelier d’écriture': 'ateliers',
  'Atelier numérique': 'numerique',
  'Jeux vidéo': 'numerique',
  'Conte': 'lecture',
  'Lecture': 'lecture',
  'Club lecture': 'lecture',
  'Exposition': 'exposition',
  'Rencontre': 'rencontres',
  'Rencontre patrimoine': 'rencontres',
  'Jeu': 'rencontres',
  'Temps fort': 'rencontres',
  'Week-end spécial': 'rencontres',
  'Journée spéciale': 'rencontres',
  'Danse': 'rencontres',
  'Spectacle': 'rencontres',
  'Musique': 'rencontres',
  'Projection': 'rencontres',
  'Concert': 'rencontres',
  'Conférence': 'conferences',
  'Conférence patrimoine': 'conferences',
};

// This field is a radio (single value) but 13/95 live events carry more than
// one "Type d'animation" tag, and 9 of those disagree on the bucket above.
// Priority order picks the narrowest bucket first, falling back to the two
// broad catch-alls last — a proposed default (posted in-thread 2026-12-08,
// not yet a client decision), not a verified fact.
export const CATEGORY_NATIVE_PRIORITY = ['numerique', 'lecture', 'exposition', 'ateliers', 'conferences', 'rencontres'];

// Same per-agenda-id trap as LABEL_SLUG_TO_ID_BY_AGENDA below, confirmed live
// (yarn dumpSchema on both agendas, 2026-12-08) — and here even the schema's
// string slug differs ("exposition" on prod, "expositions" on test), not
// just the numeric id, so resolution must go through this table and never
// through the schema's own `value` slug.
export const CATEGORY_NATIVE_TO_ID_BY_AGENDA = {
  42866895: { ateliers: 2, conferences: 3, exposition: 4, lecture: 5, numerique: 6, rencontres: 7 }, // prod
  3054602: { ateliers: 1, conferences: 2, exposition: 3, lecture: 4, numerique: 5, rencontres: 6 }, // test
};

// --- Public (audience) tagGroup -> OA `age` field {min, max} ------------------
// No existing live event on this agenda populates `age` (all 97 read back as
// {min:null,max:null}) — there is no prior convention to match. Bounds are
// the client's official correspondence table (sheet "Type de public"),
// confirmed at G2 — they supersede the earlier unconfirmed guess, notably
// "Tous publics": now an explicit 0-99 (was treated as "no restriction" /
// field omitted before this table existed). When an event carries several
// Public tags, the union (min of mins, max of maxes) is used.
export const PUBLIC_TO_AGE = {
  'Tout-petits': { min: 0, max: 3 },
  'Enfants': { min: 4, max: 11 },
  'Ados': { min: 12, max: 17 },
  'Adultes': { min: 15, max: null },
  'Tous publics': { min: 0, max: 99 },
};

// --- Accès tagGroup -> `sur-inscription` (agenda additional field, boolean) ---
// 35/97 live events already set this field manually (16 true, 19 false) — an
// existing, if sparse, convention. Source covers it on 75/92 events (better
// coverage); the remaining 17/92 leave the field unset (not a blocking gap).
export const ACCES_TO_SUR_INSCRIPTION = {
  'Gratuit - Entrée libre': false,
  'Gratuit - Sur inscription': true,
};

// --- Title phrase -> `label` additional field (checkbox, network field) -----
// Client confirmed (thread 2026-11-27) the 3 festival names that currently
// occur are unambiguous substrings of the event title — matched on title
// text only, not body prose (a loose match like "patrimoine" alone would
// catch unrelated events, e.g. "Mordus du patrimoine"). The other 4 schema
// options (Kandinsky, Les Fabriques Culturelles, Espaces Naturels
// Métropolitains, SERD) are other MEL network members' festivals and never
// occur in this source; kept absent from this list on purpose — add a
// matcher only once a title using one is actually seen.
export const TITLE_TO_LABEL = [
  { re: /nuit\(?s?\)?\s+des\s+biblioth[eè]ques/i, value: 'nuits-des-bibliotheques' },
  { re: /journ[ée]es?\s+europ[ée]ennes?\s+du\s+patrimoine|^jep\s*:/i, value: 'journees-europeennes-du-patrimoine' },
  { re: /saison\s+m[ée]diterran[ée]e/i, value: 'saison-mediterranee' },
];

// --- "Type d'animation" tagGroup -> `label`, for events where the title
// alone misses it ----------------------------------------------------------
// Found 2026-12-29: `Nuits des bibliothèques` is itself a live
// "Type d'animation" tag (uid 695, "Il était une fois... l'album !", title
// gives no clue) — the 2026-11-27 premise that the source had no dedicated
// tagGroup for this was wrong for this one value. Unioned with
// TITLE_TO_LABEL, not a replacement: most events still only carry the
// festival name in the title. No tag equivalent found for the other two
// (journees-europeennes-du-patrimoine, saison-mediterranee) — add one only
// once a live tag using it is actually seen.
export const TYPE_ANIMATION_TO_LABEL = {
  'Nuits des bibliothèques': 'nuits-des-bibliotheques',
};

// --- `label` write values: option id, NOT the schema's `value` slug --------
// Unlike `categories-metropolitaines` (same numeric id on both agendas —
// genuinely one shared MEL taxonomy), `label`'s ids are agenda-local despite
// also being schemaType "network"/origin "tags": confirmed by dumping both
// schemas and by a live write + read-back (test agenda, 2026-11-27) — sending
// the prod id (e.g. 27 for "journees-europeennes-du-patrimoine") onto the
// test agenda silently lands on the wrong option, and sending the schema's
// string `value` (the slug) is accepted with a 200 but never persists at
// all. Keyed by the live agenda's uid; `scripts/sync.js` resolves slug -> id
// right before the write, once it knows which agenda it is writing to.
export const LABEL_SLUG_TO_ID_BY_AGENDA = {
  42866895: { // prod: Médiathèque de Roubaix
    'espaces-naturels-metropolitains': 33,
    'journees-europeennes-du-patrimoine': 27,
    'kandinsky': 42,
    'les-fabriques-culturelles': 1335,
    'nuits-des-bibliotheques': 29,
    'saison-mediterranee': 43,
    'semaine-europeenne-de-reduction-des-dechets-serd': 1396,
  },
  3054602: { // test: TEST- Bibliothèques de Roubaix
    'espaces-naturels-metropolitains': 9,
    'journees-europeennes-du-patrimoine': 10,
    'kandinsky': 11,
    'les-fabriques-culturelles': 12,
    'nuits-des-bibliotheques': 13,
    'saison-mediterranee': 14,
    'semaine-europeenne-de-reduction-des-dechets-serd': 15,
  },
};
