# Callum MVP — client handover (authoritative)

**Date:** 2026-12-04  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate — **keep open**; agent cannot mark checkboxes (`issues:write` 403)  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`  
**Current head SHA (exact):** `e6adefca231c329935c670b3a585e896c11f0f06`  
**Current tip READY deployment:** `dpl_EGY4P18gJgdntdiTPKLjox5SZGMh`  
**Prior inspected head (embed defect report):** `5b5ef1f06974528026951b4a7a8dfcda947edd51` / `dpl_H2h18NUQyspMPPRxnCCeeosC6fxo`  
**Owner merge of PR #14 into #9 (inherited):** `44aa3b6219ae07885daa8e95ffbcfadd0418e283`

This document scopes the **$5k working vertical slice**: premium adult video discovery with search, categories, playable sample streams, Watch 4, admin publish gates, honest demo labeling, and an indexation-ready SEO/legal pipeline. It is **not** a $50k platform promise.

## Live preview (current head)

| Surface | URL |
| --- | --- |
| Branch alias (preferred) | https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app |
| Exact tip READY (`e6adefc` / `dpl_EGY4P18g…`) | https://callum-project-llh2zjd6j-personalstock12-gmailcoms-projects.vercel.app |
| Production (main — not this PR) | https://callum-project-lemon.vercel.app |

Preview stays **noindex** / robots disallow (`X-Robots-Tag: noindex`, `robots.txt` Disallow `/`). Production naming remains Callum until brand clearance.

## What the vertical slice does

1. **Home** — people-led hero, Featured picks (DEMO imagery), category chips, catalog shelf.
2. **Search** — query + category filter against Neon.
3. **Categories** — `/categories` index from Neon; `/category/[slug]` shelves; nav points at `/categories`.
4. **Video detail** — playable approved sample stream; DEMO badge; duration matches media (~4s loops); Open in watch grid → `/watch?slug=…`.
5. **Watch 4** — 2×2 selectable slots; **library** unmute-one-mutes-others; external YouTube/Vimeo embeds start muted (`mute=1` / `muted=1`) and are labelled **provider-controlled audio** (no exclusive-mute claim for iframes). Host allowlists are exact HTTPS hosts only.
6. **Admin** — login; moderation/publish/**unpublish**/queue/imports/keywords/ads; **Promote (clear demo)** only after explicit source/license/consent attestation. CSV/keyword imports always `isDemo=true`. Demo fixture media (`/media/demo`) can never be promoted or sitemap-indexed.
7. **SEO pipeline** — canonical/meta; VideoObject; sitemap + video-sitemap exclude draft/demo **and** `/media/demo` paths; preview defaults noindex.
8. **Partner ads** — Sponsored + Demo placement until signed creatives/permissions.
9. **Semrush** — CSV/keyword workflow; live API only when `SEMRUSH_API_KEY` is set (else labeled demo metrics).

## Safe seed

```bash
# Required for first admin create — no hardcoded fallbacks
export ADMIN_EMAIL="you@example.com"
export ADMIN_PASSWORD="unique-strong-secret"   # at least 12 chars; not known defaults
export DATABASE_URL="postgresql://..."
npm run db:seed
```

- Existing admin: passwordHash/role are **not** overwritten.
- Demo clips: `durationSeconds` synced to real ~4s MP4s; non-demo rows skipped.
- Never log or paste passwords into chat/PRs.

## Publish / unpublish a compliant sample (admin)

1. Open `/admin/login` with Vercel `ADMIN_EMAIL` / `ADMIN_PASSWORD` (never document the values).
2. Create/import a title, then set moderation APPROVED and rights/age/consent gates **explicitly**.
3. Optional: **Promote (clear demo)** via `/api/admin/promote` — blocked unless source/license/consent attested **and** media is not `/media/demo`.
4. Publish from the queue — appears on public catalog; **non-demo / non-demo-media** titles become sitemap-eligible in production.
5. **Unpublish** returns the title to `UNPUBLISHED` and drops public/sitemap eligibility.
6. Demo fixtures remain labeled DEMO and stay out of production sitemaps / stay noindex when `isDemo` or demo media paths.

## VERIFIED on current head `e6adefc` (2026-12-04)

### Embed host allowlist fix

`parseExternalSource` now: parses URL first; requires HTTPS; rejects credentials/unexpected ports; exact allowlisted hosts (`youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`, `www.youtu.be`; `vimeo.com`, `www.vimeo.com`, `player.vimeo.com`); extracts IDs only from pathname/search for that host; rejects deceptive path hosts and lookalike suffixes. YouTube embed URLs include `mute=1`; Vimeo player embeds include `muted=1` (documented as provider initial-mute; audio stays provider-controlled).

### Tests on this head

| Check | Result |
| --- | --- |
| Vitest | **40/40** (includes expanded embed allowlist cases) |
| tsc / eslint (touched files) / `npm run build` | **PASS** |
| Playwright vs tip READY | **17/17** (exclusive native mute + provider-audio copy) |
| Preview noindex | `X-Robots-Tag: noindex`; robots `Disallow: /` — `http-e6adefc.json` |
| Watch 4 screenshots 1440/390 | `e6adefc-watch4-1440.png`, `e6adefc-watch4-390.png` |

### Evidence paths (current head)

- `/cursor/stores/self/media/mvp-finish/acceptance/http-e6adefc.json`
- `/cursor/stores/self/media/mvp-finish/acceptance/screenshots-e6adefc.json`
- `/cursor/stores/self/media/mvp-finish/acceptance/e6adefc-watch4-*.png`

## Inherited prior evidence (not this head)

| Item | SHA / deploy | Notes |
| --- | --- | --- |
| Neon reversible journey | `b9281df` / `dpl_73kyR7oj…` | `neon-publish-journey-b9281df.json` — **not re-run** on `e6adefc` |
| Full HTTP matrix + 401 | `b9281df` | `http-b9281df.json` — spot-checked noindex on `e6adefc` tip only |
| Owner mute/label commits | `170e186` → `5b5ef1f` | Mute startup + provider-audio UI; host allowlist fixed in `e6adefc` |
| PR #14 merge | `44aa3b6` | Owner merge; agent did not re-merge |

## Exact blockers (honest)

1. **Adult-compatible hosting / Vercel AUP** — explicit media may be restricted.
2. **Licensed content** — demo fixture media cannot be promoted to indexable catalog.
3. **Legal AV** — soft age gate is not legal age verification.
4. **Brand/domain / Search Console / Semrush / partner** — external.
5. **No merge** — owner approval required. Vercel READY ≠ merge.
6. **Issue #13** — leave unchecked without owner proof / agent lacks `issues:write`.

## Evidence directory

`/cursor/stores/self/media/mvp-finish/acceptance/`
