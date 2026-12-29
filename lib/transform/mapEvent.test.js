import { describe, it, expect } from 'vitest';
import mapEvent, { mapCategories2 } from './mapEvent.js';
import { TYPE_ANIMATION_TO_CATEGORY_2, TYPE_ANIMATION_TO_CATEGORY_NATIVE } from './constants.js';

// Shape mirrors a real (deduped) Bokeh AFI record — see fixtures/events.json.
const EVENT = {
  uid: 420,
  title: "Atelier d'aide à la réparation de vélos avec le Busabiclou",
  description: '<img alt="" src="https://example.org/photo.png" style="width: 350px;" />',
  html: '<p><img alt="" src="https://example.org/photo.png" style="width: 350px;" /></p>'
    + '\n\n<p><span style="font-size:12px;">&copy; Busabiclou</span></p>'
    + '\n\n<p><strong>Médiathèque de Roubaix / Rdc - salle La criée</strong></p>'
    + '\n\n<p>Un atelier de r&eacute;paration participatif et solidaire.</p>'
    + '\n\n<p><strong>Contact :</strong>&nbsp;<cite>Service animation / edesruelles@ville-roubaix.fr / 03.20.66.45.00</cite></p>',
  keywords: ';Tous publics;Atelier;Gratuit - Entrée libre',
  updatedAt: '2026-09-17T18:06:53+02:00',
  tagGroups: [
    { uid: '102', name: 'Public', tags: 'Tous publics' },
    { uid: '9', name: "Type d'animation", tags: 'Atelier' },
    { uid: '39', name: 'Accès', tags: 'Gratuit - Entrée libre' },
  ],
  timings: [{ start: '2026-08-22T14:00:00+02:00', end: '2026-08-22T17:00:00+02:00' }],
};

describe('mapEvent', () => {
  it('produces an ext-id keyed on the source uid', () => {
    const { extId } = mapEvent(EVENT);
    expect(extId).toEqual({ key: 'bokeh', value: '420' });
  });

  it('maps title, short and long description, stripping image/credit/venue/contact blocks', () => {
    const { oa } = mapEvent(EVENT);
    expect(oa.title.fr).toBe("Atelier d'aide à la réparation de vélos avec le Busabiclou");
    expect(oa.description.fr).toBe('Un atelier de réparation participatif et solidaire.');
    expect(oa.longDescription.fr).toContain('atelier de réparation participatif');
    expect(oa.longDescription.fr).not.toContain('Contact');
    expect(oa.longDescription.fr).not.toContain('Médiathèque de Roubaix / Rdc');
  });

  it('extracts the image URL from the description field and the credit from html', () => {
    const { oa } = mapEvent(EVENT);
    expect(oa._imageUrl).toBe('https://example.org/photo.png');
    expect(oa.imageCredits).toBe('Busabiclou');
  });

  it('extracts the credit and strips the line when it is wrapped in a nested span (uid 319 shape, G4 QC)', () => {
    const html = EVENT.html.replace(
      '<p><span style="font-size:12px;">&copy; Busabiclou</span></p>',
      '<p><span style="font-size:12px;">&copy;&nbsp;<span class="field-name-field-copyright">Collections Archives municipales de Roubaix</span></span></p>',
    );
    const { oa } = mapEvent({ ...EVENT, html });
    expect(oa.imageCredits).toBe('Collections Archives municipales de Roubaix');
    expect(oa.description.fr).not.toContain('©');
    expect(oa.longDescription.fr).not.toContain('©');
  });

  it('falls back to the first <img> in html when description is empty (event 587 shape)', () => {
    const { oa } = mapEvent({ ...EVENT, description: '' });
    expect(oa._imageUrl).toBe('https://example.org/photo.png');
  });

  it('leaves registration empty when the source is not flagged "Sur inscription", even with a contact block', () => {
    const { oa } = mapEvent(EVENT); // EVENT is "Gratuit - Entrée libre"
    expect(oa.registration).toBeUndefined();
  });

  it('leaves registration empty even when flagged "Sur inscription" (client decision 2026-12-07: no registration URL to point to yet)', () => {
    const { oa } = mapEvent({
      ...EVENT,
      tagGroups: [...EVENT.tagGroups.filter((t) => t.name !== 'Accès'), { uid: '39', name: 'Accès', tags: 'Gratuit - Sur inscription' }],
    });
    expect(oa.registration).toBeUndefined();
  });

  it('leaves registration empty when there is no Accès tag at all, even with a contact block', () => {
    const { oa } = mapEvent({ ...EVENT, tagGroups: EVENT.tagGroups.filter((t) => t.name !== 'Accès') });
    expect(oa.registration).toBeUndefined();
  });

  it('builds timings (UTC) and sets the fixed mono-site location', () => {
    const { oa, location } = mapEvent(EVENT);
    expect(oa.timings).toEqual([{ begin: '2026-08-22T12:00:00.000Z', end: '2026-08-22T15:00:00.000Z' }]);
    expect(oa.attendanceMode).toBe(1);
    expect(oa.locationUid).toBe(12012029);
    expect(location).toBeNull();
  });

  it('maps "Type d\'animation" to the required categories-metropolitaines field', () => {
    const { oa } = mapEvent(EVENT);
    expect(oa['categories-metropolitaines']).toEqual([3]); // Atelier
    expect(oa['categories-saisies']).toBe(1394);
  });

  it('maps "Tous publics" to the explicit 0-99 range', () => {
    const { oa } = mapEvent(EVENT);
    expect(oa.age).toEqual({ min: 0, max: 99 });
  });

  it('derives an age range from a non-"Tous publics" audience tag', () => {
    const { oa } = mapEvent({
      ...EVENT,
      tagGroups: [{ uid: '102', name: 'Public', tags: 'Ados' }],
    });
    expect(oa.age).toEqual({ min: 12, max: 17 });
  });

  it('maps Accès to the sur-inscription additional field', () => {
    const free = mapEvent(EVENT).oa;
    expect(free['sur-inscription']).toBe(false);
    const registered = mapEvent({
      ...EVENT,
      tagGroups: [{ uid: '39', name: 'Accès', tags: 'Gratuit - Sur inscription' }],
    }).oa;
    expect(registered['sur-inscription']).toBe(true);
  });

  it('leaves sur-inscription unset when the source has no Accès tag', () => {
    const { oa } = mapEvent({ ...EVENT, tagGroups: EVENT.tagGroups.filter((t) => t.name !== 'Accès') });
    expect(oa['sur-inscription']).toBeUndefined();
  });

  it('does not set label when the title names no known festival', () => {
    const { oa } = mapEvent(EVENT);
    expect(oa.label).toBeUndefined();
  });

  it('maps a festival name in the title to the label additional field', () => {
    expect(mapEvent({ ...EVENT, title: 'Nuit des bibliothèques : karaoké' }).oa.label)
      .toEqual(['nuits-des-bibliotheques']);
    expect(mapEvent({ ...EVENT, title: 'Nuit(s) des bibliothèques' }).oa.label)
      .toEqual(['nuits-des-bibliotheques']);
    expect(mapEvent({ ...EVENT, title: 'Journées européennes du Patrimoine' }).oa.label)
      .toEqual(['journees-europeennes-du-patrimoine']);
    expect(mapEvent({ ...EVENT, title: "JEP : Des gommettes pour des courettes" }).oa.label)
      .toEqual(['journees-europeennes-du-patrimoine']);
    expect(mapEvent({ ...EVENT, title: 'Saison Méditerranée : Les mains de ma mère' }).oa.label)
      .toEqual(['saison-mediterranee']);
  });

  it('does not match a generic mention of "patrimoine" alone to the JEP label', () => {
    const { oa } = mapEvent({ ...EVENT, title: 'Mordus du patrimoine' });
    expect(oa.label).toBeUndefined();
  });

  it('maps the "Nuits des bibliothèques" Type d\'animation tag to label even when the title gives no clue', () => {
    const { oa } = mapEvent({
      ...EVENT,
      title: "Il était une fois... l'album !",
      tagGroups: [...EVENT.tagGroups, { uid: '9', name: "Type d'animation", tags: 'Nuits des bibliothèques' }],
    });
    expect(oa.label).toEqual(['nuits-des-bibliotheques']);
  });

  it('does not duplicate the label when both the title and the tag name the same festival', () => {
    const { oa } = mapEvent({
      ...EVENT,
      title: 'Nuit des bibliothèques : karaoké',
      tagGroups: [...EVENT.tagGroups, { uid: '9', name: "Type d'animation", tags: 'Nuits des bibliothèques' }],
    });
    expect(oa.label).toEqual(['nuits-des-bibliotheques']);
  });

  it('folds "Jeu" into the client-confirmed conference-rencontre merge', () => {
    const { oa } = mapEvent({
      ...EVENT,
      tagGroups: [{ uid: '9', name: "Type d'animation", tags: 'Jeu' }],
    });
    expect(oa['categories-metropolitaines']).toEqual([7]);
  });

  // Reserved mapping for categories-metropolitaines-2 (not yet active on the
  // agenda schema) — not called from mapEvent's output; see constants.js.
  it('does not write categories-metropolitaines-2 (reserved, unwired)', () => {
    const { oa } = mapEvent(EVENT);
    expect(oa['categories-metropolitaines-2']).toBeUndefined();
  });

  it('maps "Type d\'animation" to the native `categories` field (slug, not an id)', () => {
    const { oa } = mapEvent(EVENT); // EVENT tags 'Atelier'
    expect(oa.categories).toBe('ateliers');
  });

  it('does not set `categories` when the event has no "Type d\'animation" tag', () => {
    const { oa } = mapEvent({ ...EVENT, tagGroups: EVENT.tagGroups.filter((t) => t.name !== "Type d'animation") });
    expect(oa.categories).toBeUndefined();
  });

  it('resolves a conflicting multi-tag event to the narrowest bucket, not the broad catch-all', () => {
    // live conflict case (event 456): Atelier (ateliers) + Lecture (lecture) — lecture wins
    expect(mapEvent({
      ...EVENT,
      tagGroups: [
        { uid: '9', name: "Type d'animation", tags: 'Atelier' },
        { uid: '9', name: "Type d'animation", tags: 'Lecture' },
      ],
    }).oa.categories).toBe('lecture');
    // live conflict case (event 458): Rencontre (rencontres) + Conférence (conferences) — conferences wins
    expect(mapEvent({
      ...EVENT,
      tagGroups: [
        { uid: '9', name: "Type d'animation", tags: 'Rencontre' },
        { uid: '9', name: "Type d'animation", tags: 'Conférence' },
      ],
    }).oa.categories).toBe('conferences');
  });

  it('TYPE_ANIMATION_TO_CATEGORY_NATIVE covers every live "Type d\'animation" value', () => {
    const liveValues = [
      'Atelier', 'Atelier Zéro déchet', 'Atelier numérique', 'Atelier patrimoine',
      'Concert', 'Conférence', 'Conférence patrimoine', 'Conte', 'Exposition', 'Jeu',
      'Jeux vidéo', 'Journée spéciale', 'Lecture', 'Musique', 'Projection', 'Rencontre',
      'Rencontre patrimoine', 'Spectacle', 'Temps fort', 'Week-end spécial',
    ];
    for (const tag of liveValues) {
      expect(TYPE_ANIMATION_TO_CATEGORY_NATIVE[tag]).toBeDefined();
    }
  });

  it('mapCategories2 covers every live "Type d\'animation" value', () => {
    const liveValues = [
      'Atelier', 'Atelier Zéro déchet', 'Atelier numérique', 'Atelier patrimoine',
      'Concert', 'Conférence', 'Conférence patrimoine', 'Conte', 'Exposition', 'Jeu',
      'Jeux vidéo', 'Journée spéciale', 'Lecture', 'Musique', 'Projection', 'Rencontre',
      'Rencontre patrimoine', 'Spectacle', 'Temps fort', 'Week-end spécial',
    ];
    for (const tag of liveValues) {
      expect(TYPE_ANIMATION_TO_CATEGORY_2[tag]).toBeDefined();
      const ids = mapCategories2({
        ...EVENT,
        tagGroups: [{ uid: '9', name: "Type d'animation", tags: tag }],
      });
      expect(ids).toEqual([TYPE_ANIMATION_TO_CATEGORY_2[tag]]);
    }
  });
});
