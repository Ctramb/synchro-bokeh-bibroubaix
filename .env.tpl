# .env.tpl — committed template. Generate the real .env with:
#
#   yarn env        (= op inject -f -i .env.tpl -o .env ; written mode 0600)
#
# Secret values are mustache-wrapped 1Password references; the field label
# is the env var name, verbatim. Non-secret values (agenda UIDs, project ids,
# keywords) stay literal: they belong in git.
# Never edit .env by hand; never commit it (.gitignore: *.env, !*.env.tpl).

# --- OpenAgenda target ---
# Production agenda: Médiathèque de Roubaix (42866895).
# Test agenda: TEST- Bibliothèques de Roubaix (3054602) — same OA account,
# same API_SECRET covers both (confirmed in the Discord thread, 2026-10-02).
export AGENDA_UID=42866895
export API_SECRET="{{ op://Synchros/synchro-bibroubaix-bokeh/API_SECRET }}"

export TEST_AGENDA_UID=3054602
export TEST_API_SECRET="{{ op://Synchros/synchro-bibroubaix-bokeh/API_SECRET }}"

# --- Source: Bokeh AFI (Médiathèque de Roubaix), unauthenticated feed ---
export BOKEH_API_BASE="https://www.mediathequederoubaix.fr/cms/openagenda/id_profil/53/id_module/20"
# username/password/ID present in the vault item but unused: the feed above
# answers 200 with zero auth. Purpose not yet clarified with the client
# (non-blocking, raised at G0).

# --- Logging ---
# InsightOps (EU) ingestion token — when set, info+ lines ship as structured
# JSON. Leave commented in dev: console output is on by default
# (narrow it with DEBUG=bokeh-bibroubaix-sync:*).

# --- Runtime ---
# Production STATE_FILE_PATH / TZ are set in the pm2 env block
# (ecosystem.config.cjs), not here. Dev default: <project>/.sync-state.json.
