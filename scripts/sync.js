import { fileURLToPath } from 'node:url';
import logs from '../lib/logger.js';
import { createSourceSDK } from '../lib/SourceSDK.js';
import { runSync } from '../lib/syncCore.js';
import { loadState, saveState } from '../lib/state.js';
import { EXT_KEY, LABEL_SLUG_TO_ID_BY_AGENDA, CATEGORY_NATIVE_TO_ID_BY_AGENDA } from '../lib/transform/constants.js';
import createAccessTokenGetter from '../utils/oa/getAccessToken.js';
import setEvent from '../utils/oa/setEvent.js';
import setLocation from '../utils/oa/setLocation.js';
import removeAgendaEvent from '../utils/oa/removeAgendaEvent.js';
import listAllAgendaEvents from '../utils/oa/listAllAgendaEvents.js';

const args = new Set(process.argv.slice(2));
const options = {
  dryRun: args.has('--dry-run'),
  reconcile: args.has('--reconcile'),
  limit: Number([...args].map((a) => a.match(/^--limit=(\d+)$/)).find(Boolean)?.[1]) || null,
};
const useTest = args.has('--test');
const agendaUID = useTest ? process.env.TEST_AGENDA_UID : process.env.AGENDA_UID;
const secret = useTest ? process.env.TEST_API_SECRET : process.env.API_SECRET;

const log = logs('run');
const startedAt = Date.now();
log.info('sync run started', { agendaUID, test: useTest, ...options });

try {
  const sdk = createSourceSDK({ base: process.env.BOKEH_API_BASE });
  const source = await sdk.loadAll();
  log.info('source loaded', { sourceEvents: source.events.length });

  const getToken = createAccessTokenGetter(secret);
  const accessToken = await getToken();
  const ctx = { accessToken, agendaUID };

  const oa = {
    upsertLocation: (loc) => setLocation(ctx, loc.extId.key, loc.extId.value, loc.oa).then((l) => l.uid),
    upsertEvent: async (value, payload, imageUrl) => {
      // mapEvent.js emits `label` as the schema's string slugs (agenda-agnostic,
      // testable); the write API wants this agenda's numeric option id instead
      // (see LABEL_SLUG_TO_ID_BY_AGENDA — ids are NOT shared across agendas here).
      if (payload.label) {
        const idBySlug = LABEL_SLUG_TO_ID_BY_AGENDA[agendaUID] || {};
        payload = { ...payload, label: payload.label.map((slug) => idBySlug[slug]).filter((id) => id != null) };
      }
      // Same per-agenda id (and even slug) trap as `label` — see
      // CATEGORY_NATIVE_TO_ID_BY_AGENDA. `categories` is a radio field: a
      // single id, not an array.
      if (payload.categories) {
        const idByBucket = CATEGORY_NATIVE_TO_ID_BY_AGENDA[agendaUID] || {};
        const id = idByBucket[payload.categories];
        const { categories: _, ...rest } = payload;
        payload = id != null ? { ...rest, categories: id } : rest;
      }
      // JSON `image: {url, credits}` lets OA fetch the cover itself and is the
      // only shape that persists imageCredits — the multipart upload (data
      // JSON + image bytes) answers 200 but silently drops the credit (found
      // at Step 4 QC, 2026-12-07; same fix as synchro-ts-hautemarne).
      if (imageUrl) {
        const { imageCredits, ...rest } = payload;
        payload = { ...rest, image: { url: imageUrl, credits: imageCredits } };
      }
      return setEvent(ctx, EXT_KEY, value, payload, null);
    },
    removeEvent: (value) => removeAgendaEvent(ctx, EXT_KEY, value),
    listSynced: () => listAllAgendaEvents({ secret, agendaUID }, { extKey: EXT_KEY }),
  };

  const stateFile = process.env.STATE_FILE_PATH || fileURLToPath(new URL('../.sync-state.json', import.meta.url));
  const state = loadState(stateFile);
  const stats = await runSync({ source, oa, state, agendaUID, options });
  if (!options.dryRun) saveState(stateFile, state);
  log.info('sync run completed', { agendaUID, durationMs: Date.now() - startedAt, ...stats });
} catch (err) {
  log.error(`sync run failed: ${err.message}`, { agendaUID, durationMs: Date.now() - startedAt, error: err });
  process.exitCode = 1;
}
