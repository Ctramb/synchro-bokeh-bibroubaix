# QC — published vs source spot check

Agenda `3054602` · generated 2026-12-08T09:11:29.401Z by `scripts/spotCheck.js`.
Baseline: the fixtures snapshot (fixtures/events.json) — no public per-event source page for Bokeh. The "synced" column is the local transform's output over the
fixtures snapshot — if the source moved since `yarn download`, refresh fixtures first.

Fill in a verdict per event (see `reference/quality-control.md`): **OK** /
**sync bug** (fix, re-run, re-check) / **source data issue** (report upstream) /
**accepted transform choice** (document). Open the published and source pages —
image correctness, map pin placement and text fidelity need eyes, not diffs.

## Reconciliation

| | count |
|---|---|
| source records | 95 |
| merged events | 95 |
| excluded by filter | 7 |
| skipped (unmappable) | 0 |
| **expected published** | **88** |
| **actually published** | **88** |

✓ published set matches the snapshot exactly.

## Sample (9 events, edge-biased)

### 1. `425` — Les racontées

Traits: multi-occurrence, image, has-credit, has-age, has-sur-inscription, transform-warnings, html-heavy-description
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/les-racontees
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Les racontées | Les racontées |
| description | ► De septembre à juin Je peux venir librement avec mon/mes enfant(s) pour écouter des histoires racontées par les biblio… | ► De septembre à juin Je peux venir librement avec mon/mes enfant(s) pour écouter des histoires racontées par les biblio… |
| longDescription (chars) | 941 | 941 |
| timings (count) | 26 | 26 |
| first timing | 2026-09-15T08:00:00.000Z | 2026-09-15T10:00:00+02:00 |
| last timing | 2026-12-30T15:00:00.000Z | 2026-12-30T16:00:00+01:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | Anaïs Gadeau - Ville de Roubaix | Anaïs Gadeau - Ville de Roubaix |
| image | https://www.mediathequederoubaix.fr/userfiles/image/agenda/Jeunesse/Photos%20Agenda%20nouveau%20portail.png | cb095c33544748f59c7360644ee67002.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [15] | 15 |
| categories-saisies | 1394 | 1394 |
| age | {"min":0,"max":11} | {"min":0,"max":11} |
| sur-inscription | false | null |

Verdict: [x] source data issue
Notes: Cécile (msg 1579911228925673613, 2026-12-08): horaires incorrects mais reconnus côté Bokeh, pas notre code ; espace superflu dans la description confirmé être la structure même de la fiche Bokeh (msg 1579916432911900703). Catégories confirmées bonnes le même jour.

### 2. `525` — Nuit des bibliothèques

Traits: image, has-credit, has-age, has-sur-inscription, transform-warnings, longest-description
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/nuit-des-bibliotheques-4400574
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Nuit des bibliothèques | Nuit des bibliothèques |
| description | À l’occasion de la Nuit des bibliothèques, poursuivons notre voyage en Méditerranée le temps d’un week-end festif. Au pr… | À l’occasion de la Nuit des bibliothèques, poursuivons notre voyage en Méditerranée le temps d’un week-end festif. Au pr… |
| longDescription (chars) | 1357 | 1357 |
| timings (count) | 2 | 2 |
| first timing | 2026-10-03T12:30:00.000Z | 2026-10-03T14:30:00+02:00 |
| last timing | 2026-10-04T15:30:00.000Z | 2026-10-04T17:30:00+02:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | Métropole Européenne de Lille | Métropole Européenne de Lille |
| image | https://www.mediathequederoubaix.fr/userfiles/image/agenda/Photos%20Agenda%20nouveau%20portail(9).png | 3fa21d12f182437f81caf921e8589afe.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [7] | 7 |
| categories-saisies | 1394 | 1394 |
| age | {"min":0,"max":99} | {"min":0,"max":99} |
| sur-inscription | false | null |

Verdict: [x] accepted transform choice
Notes: Cécile flagged âge imprécis (msg 1579779409001455686 + 1579911228925673613); résolu 2026-12-09 (msg 1580133271558295623, point 3): mapping tagGroup Public conservé, pas d'extraction texte libre.

### 3. `471` — Après-midi puzzles

Traits: multi-occurrence, image, has-credit, has-age
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/apres-midi-puzzles
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Après-midi puzzles | Après-midi puzzles |
| description | Nous vous proposons un moment de détente en solo, en famille ou entre amis. Notre sélection de puzzles est à votre dispo… | Nous vous proposons un moment de détente en solo, en famille ou entre amis. Notre sélection de puzzles est à votre dispo… |
| longDescription (chars) | 320 | 320 |
| timings (count) | 2 | 2 |
| first timing | 2026-08-19T12:30:00.000Z | 2026-08-19T14:30:00+02:00 |
| last timing | 2026-09-06T15:30:00.000Z | 2026-09-06T17:30:00+02:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | Canva / Antikainien | Canva / Antikainien |
| image | https://www.mediathequederoubaix.fr/userfiles/image/agenda/jeux/puzzle-canvaantikainien.png | 0cceace5f89a42aebf36dd8a07e4532a.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [7] | 7 |
| categories-saisies | 1394 | 1394 |
| age | {"min":0,"max":99} | {"min":0,"max":99} |
| sur-inscription | null | null |

Verdict: [x] OK
Notes: Cécile (msg 1579911228925673613): "ok".

### 4. `319` — Mordus du patrimoine

Traits: image, no-credit, has-age
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/mordus-du-patrimoine-6157624
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Mordus du patrimoine | Mordus du patrimoine |
| description | © Collections Archives municipales de Roubaix Vous êtes fan de l’histoire de Roubaix ? Le patrimoine et les activités de… | © Collections Archives municipales de Roubaix Vous êtes fan de l’histoire de Roubaix ? Le patrimoine et les activités de… |
| longDescription (chars) | 555 | 555 |
| timings (count) | 1 | 1 |
| first timing | 2026-05-23T08:00:00.000Z | 2026-05-23T10:00:00+02:00 |
| last timing | 2026-05-23T10:30:00.000Z | 2026-05-23T12:30:00+02:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | — | — |
| image | https://www.mediathequederoubaix.fr/userfiles/image/agenda/Patrimoine/la_laiterie_1_0.jpg | 961789673a2941f3ad73d9dd83be3d64.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [7] | 7 |
| categories-saisies | 1394 | 1394 |
| age | {"min":0,"max":99} | {"min":0,"max":99} |
| sur-inscription | null | null |

Verdict: [x] sync bug — fixed
Notes: Cécile marked "ok" (msg 1579911228925673613), but checking the history of these 9 cards surfaced an unreported bug: image credit in nested markup (span/font tags) wasn't extracted, leaving an "© Collections Archives…" line stuck at the top of the description with no credit field. Fixed, 0/95 leaks on re-check (msg 1579916432911900703).

### 5. `417` — Lectures en herbe

Traits: image, has-credit, has-age, transform-warnings
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/lectures-en-herbe-6462165
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Lectures en herbe | Lectures en herbe |
| description | De 15h à 17h Cet été, les livres prennent l'air sur les pelouses des parcs et jardins de Roubaix. Découvrez des lectures… | De 15h à 17h Cet été, les livres prennent l'air sur les pelouses des parcs et jardins de Roubaix. Découvrez des lectures… |
| longDescription (chars) | 724 | 724 |
| timings (count) | 1 | 1 |
| first timing | 2026-07-06T22:00:00.000Z | 2026-07-07T00:00:00+02:00 |
| last timing | 2026-07-07T00:00:00.000Z | 2026-07-07T02:00:00+02:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | Anaïs Gadeau - Ville de Roubaix | Anaïs Gadeau - Ville de Roubaix |
| image | https://www.mediathequederoubaix.fr/userfiles/image/agenda/Jeunesse/IMG_20250708_160707.jpg | 1d73051e718e4e1ea952059bc4e586c6.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [15] | 15 |
| categories-saisies | 1394 | 1394 |
| age | {"min":0,"max":11} | {"min":0,"max":11} |
| sur-inscription | null | null |

Verdict: [x] source data issue
Notes: Cécile (msg 1579779409001455686 + 1579911228925673613): "horaire n'importe quoi" — the raw Bokeh feed gives a multi-week/garbage span for what's really a short recurring slot. buildTimings already clamps/splits (not a raw passthrough); the remaining imprecision is the source's own prose-only schedule, flagged via stats.timingWarnings since 2026-12-08.

### 6. `420` — Atelier d'aide à la réparation de vélos avec le Busabiclou

Traits: multi-occurrence, image, has-credit, has-age, has-sur-inscription
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/atelier-daide-a-la-reparation-de-velos-avec-le-busabiclou
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Atelier d'aide à la réparation de vélos avec le Busabiclou | Atelier d'aide à la réparation de vélos avec le Busabiclou |
| description | Le Busabiclou est un atelier d’auto-réparation participatif et solidaire, où vous trouverez tout ce qu’il vous faut pour… | Le Busabiclou est un atelier d’auto-réparation participatif et solidaire, où vous trouverez tout ce qu’il vous faut pour… |
| longDescription (chars) | 334 | 334 |
| timings (count) | 7 | 7 |
| first timing | 2026-08-22T12:00:00.000Z | 2026-08-22T14:00:00+02:00 |
| last timing | 2026-11-08T16:00:00.000Z | 2026-11-08T17:00:00+01:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | Busabiclou | Busabiclou |
| image | https://www.mediathequederoubaix.fr/userfiles/image/agenda/Ateliers/Photos%20Agenda%20nouveau%20portail%20(2).png | 31d5e9c3401146b9afa6885c2f3b18b8.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [3] | 3 |
| categories-saisies | 1394 | 1394 |
| age | {"min":0,"max":99} | {"min":0,"max":99} |
| sur-inscription | false | null |

Verdict: [x] OK
Notes: Cécile (msg 1579911228925673613): "ok".

### 7. `564` — Journées européennes du Patrimoine

Traits: image, has-credit, has-age, has-sur-inscription, transform-warnings
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/journees-europeennes-du-patrimoine-8347931
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Journées européennes du Patrimoine | Journées européennes du Patrimoine |
| description | Les rues de Roubaix gardent l'empreinte de son passé industriel. Beaucoup d'usines, cheminées et courées ont été démolie… | Les rues de Roubaix gardent l'empreinte de son passé industriel. Beaucoup d'usines, cheminées et courées ont été démolie… |
| longDescription (chars) | 1210 | 1210 |
| timings (count) | 2 | 2 |
| first timing | 2026-09-19T07:59:00.000Z → 2026-09-19T22:00:00.000Z | 2026-09-19T09:59:00+02:00 → 2026-09-20T00:00:00+02:00 |
| last timing | 2026-09-19T22:00:00.000Z → 2026-09-20T14:30:00.000Z | 2026-09-20T00:00:00+02:00 → 2026-09-20T16:30:00+02:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | Jean Leblanc | Jean Leblanc |
| image | https://www.mediathequederoubaix.fr/userfiles/image/agenda/Patrimoine/b573ead8c2e4-HEADER_960X1080.jpg | bad578a561234be4b1784a4bec5cf834.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [7] | 7 |
| categories-saisies | 1394 | 1394 |
| age | {"min":0,"max":99} | {"min":0,"max":99} |
| sur-inscription | false | null |

Verdict: ✅ accepted transform choice (âge) — closed 2026-12-21
Notes: She opened this page 2026-12-18 and said "l'age et les horaires ne sont pas bons" (distinct from her earlier "JEP" feedback, which was about a different source record, extId `bokeh:561`).
- **Horaires — real bug, fixed.** Bokeh gives one 30h30 span for the whole weekend; `buildTimings.js` was splitting multi-day spans on a rolling 24h-from-start window, so this read as open overnight (sam 09:59→dim 09:59). Fixed to split at calendar midnight instead (sam 09:59→00:00, 00:00→16:30) — approved by her 2026-12-18 ("ok pour correctif horaires"). Also affects uids 417, 425, 525, 526, 535 (417/535 separately clamped as implausible spans, unrelated to this fix). New regression test added (`buildTimings.test.js`), 88/88 tests green, re-verified against this record's live-read-back data after restore.
- **Âge — closed 2026-12-21.** She answered "pas d'exception, on colle au mapping qui avait été validé": tagGroup "Tous publics" → {0,99} (09/12-decided mapping) stands as-is, no text-extraction fallback for "Dès 5 ans". Same limitation as nuit-des-bibliothèques/loisirs-créatifs, now confirmed rather than just accepted by default. No code change.

### 8. `478` — Atelier Blason - Crée ton emblème du Moyen Âge !

Traits: image, has-credit, has-age
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/atelier-blason-cree-ton-embleme-du-moyen-age
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Atelier Blason - Crée ton emblème du Moyen Âge ! | Atelier Blason - Crée ton emblème du Moyen Âge ! |
| description | Comment faisait-on pour reconnaître un chevalier lorsque tout le monde portait une armure ? Grâce aux blasons ! Après un… | Comment faisait-on pour reconnaître un chevalier lorsque tout le monde portait une armure ? Grâce aux blasons ! Après un… |
| longDescription (chars) | 566 | 566 |
| timings (count) | 1 | 1 |
| first timing | 2026-07-25T12:00:00.000Z | 2026-07-25T14:00:00+02:00 |
| last timing | 2026-07-25T14:00:00.000Z | 2026-07-25T16:00:00+02:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | Canva | Canva |
| image | https://www.mediathequederoubaix.fr/userfiles/image/agenda/Ateliers/Photos%20Agenda%20nouveau%20portail.png | 5448f1e83a884886897b66c19d7ba089.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [3] | 3 |
| categories-saisies | 1394 | 1394 |
| age | {"min":4,"max":11} | {"min":4,"max":11} |
| sur-inscription | null | null |

Verdict: [x] OK
Notes: Cécile (msg 1579911228925673613): "ok".

### 9. `472` — Loisirs créatifs

Traits: image, has-credit, has-age, control
- Published: https://openagenda.com/test-bibliotheques-de-roubaix/events/loisirs-creatifs-3302348
- Source: no public page known — compare against the fixtures record

| field | synced (local transform) | published (read-back) |
|---|---|---|
| title | Loisirs créatifs | Loisirs créatifs |
| description | Cet après-midi, la Médiathèque vous propose des ateliers créatifs, au programme : marque-pages, et confection de bracele… | Cet après-midi, la Médiathèque vous propose des ateliers créatifs, au programme : marque-pages, et confection de bracele… |
| longDescription (chars) | 224 | 224 |
| timings (count) | 1 | 1 |
| first timing | 2026-08-26T12:30:00.000Z | 2026-08-26T14:30:00+02:00 |
| last timing | 2026-08-26T14:30:00.000Z | 2026-08-26T16:30:00+02:00 |
| locationUid | 12012029 | 12012029 |
| imageCredits | Canva / Nikolay Donetsk | Canva / Nikolay Donetsk |
| image | https://www.mediathequederoubaix.fr/userfiles/image/loisirscreatifs.png | fd5dec86736049b18d4b7893750d86e9.base.image.jpg |
| registration | — | — |
| categories-metropolitaines | [3] | 3 |
| categories-saisies | 1394 | 1394 |
| age | {"min":0,"max":99} | {"min":0,"max":99} |
| sur-inscription | null | null |

Verdict: [x] accepted transform choice
Notes: Cécile flagged "à partir de 5 ans" not captured (msg 1579779409001455686 + 1579911228925673613); resolved 2026-12-09 (msg 1580133271558295623, point 3): mapping tagGroup Public conservé, pas d'extraction texte libre.

