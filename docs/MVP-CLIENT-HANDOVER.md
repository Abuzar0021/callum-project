# Callum MVP — client handover (authoritative)

**Date:** 2026-12-01  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate — **keep open**; agent cannot mark checkboxes (`issues:write` 403) — see proposal in PR #9 / evidence JSON  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`  
**Owner tip (PR #14 merged into #9):** `44aa3b6219ae07885daa8e95ffbcfadd0418e283`  
**Follow-up tip (gated demo promotion + Neon journey):** `453982b9308ac33db6cd9de1c05c355eb66d2b9d`

This document scopes the **$5k working vertical slice**: premium adult video discovery with search, categories, playable sample streams, Watch 4, admin publish gates, honest demo labeling, and an indexation-ready SEO/legal pipeline. It is **not** a $50k platform promise.

## Live preview

| Surface | URL |
| --- | --- |
| Branch alias (preferred) | https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app |
| Tip READY @ `44aa3b6` | https://callum-project-f8p2l11pg-personalstock12-gmailcoms-projects.vercel.app |
| Production (main — not this PR) | https://callum-project-lemon.vercel.app |

Preview stays **noindex** / robots disallow (`X-Robots-Tag: noindex`, `robots.txt` Disallow `/`). Production naming remains Callum until brand clearance.

## What the vertical slice does

1. **Home** — people-led hero, Featured picks (DEMO imagery), category chips, catalog shelf.
2. **Search** — query + category filter against Neon.
3. **Categories** — `/categories` index from Neon; `/category/[slug]` shelves; nav points at `/categories`.
4. **Video detail** — playable approved sample stream; DEMO badge; duration matches media (~4s loops); Open in watch grid → `/watch?slug=…`.
5. **Watch 4** — 2×2 selectable slots; unmute one mutes others; library pickers; persistence/reset. Loop/mute controls verified in Playwright + screenshots.
6. **Admin** — login; moderation/publish/**unpublish**/queue/imports/keywords/ads; **Promote (clear demo)** only after explicit source/license/consent attestation. CSV/keyword imports always `isDemo=true`. Demo fixture media (`/media/demo`) can never be promoted or sitemap-indexed.
7. **SEO pipeline** — canonical/meta; VideoObject; sitemap + video-sitemap exclude draft/demo **and** `/media/demo` paths; preview `pageMetadata` defaults noindex.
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

## VERIFIED results (this pass)

### Code / tests (local against Callum schema; secrets redacted)

| Check | Result |
| --- | --- |
| Owner PR #14 into #9 | **VERIFIED** tip `44aa3b6` (no re-merge by agent) |
| Vitest | **36/36** |
| Playwright | **17/17** (search re-run after one flake) |
| tsc / build | **0 errors**; `/api/admin/promote` in build output |
| Auth journey script | `scripts/neon-publish-journey.mjs` |

### Authenticated reversible journey (local Postgres + same APIs)

Evidence: `/cursor/stores/self/media/mvp-finish/acceptance/neon-publish-journey.json`

Steps **PASS**: login → keyword → draft (`isDemo`) → editor → rights/consent review → moderate → **promote blocked** (demo media + missing source) → enqueue → publish → public detail **noindex** + canonical → search finds title → **sitemap excludes** slug → unpublish → 404 → robots `Disallow: /`.

### Tip `44aa3b6` HTTP (Neon-backed preview)

Evidence: `/cursor/stores/self/media/mvp-finish/acceptance/tip-44aa3b6-http.json`

`/`, `/watch`, `/categories`, `/robots.txt`, `/sitemap.xml` → **200** + `X-Robots-Tag: noindex`; robots `Disallow: /`.

### Neon authenticated journey (preview) — VERIFIED

One-shot build `dpl_7NeACdPxeqfJL85gkTy7MT45FYZ4` ran `scripts/neon-publish-journey.mjs` against tip READY `https://callum-project-l24eez0iv-personalstock12-gmailcoms-projects.vercel.app` using injected Vercel `ADMIN_*` (values never logged).

Evidence: `/cursor/stores/self/media/mvp-finish/acceptance/neon-publish-journey-preview.json` (+ build log transcript).

**PASS:** login 200 → keyword → draft (`isDemo`) → editor → rights/consent → moderate → promote **409 blocked** (demo media) → enqueue → publish → detail noindex + canonical → search hit → sitemap **excludes** slug → unpublish → 404 → robots `Disallow: /`.

Project build/install commands restored to Next defaults after the one-shot.

### Watch 4

Screenshots: `watch4-1440-controls.png`, `watch4-1440-after-toggle.png`, `watch4-390.png` under acceptance folder. Mute + Loop controls **visible** and toggled in capture script; Playwright four-view test green.

## Google Search Console (production handoff)

1. Verify the production domain property in Search Console.
2. Submit `https://<production-host>/sitemap.xml`.
3. Use URL Inspection → Request indexing for priority URLs as needed.
4. Do **not** expect Callum to call Google’s Indexing API — that is out of scope and not implemented.
5. Follow Google’s [explicit content guidelines](https://developers.google.com/search/docs/specialty/explicit/guidelines) and [recrawl docs](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

## Semrush / partner later

| Gate | How |
| --- | --- |
| Semrush live | Set `SEMRUSH_API_KEY` in Vercel; admin Keywords shows live mode. Without it: demo metrics only. |
| Partner ads | Supply signed placement + creatives; until then UI shows Sponsored + Demo placement. |
| Reddit / scraping | Phase 2 — commercial auth required; current connector is stub. |

## Phase 2 (out of $5k slice)

- Large-scale scraping / protected-source ingestion
- Richer Candy.ai creative integration
- Jurisdiction-grade AV vendors
- Adult-compatible hosting migration if Vercel AUP blocks explicit media
- Production brand/domain (VELAFOUR clearance)
- Counsel-approved legal packets

## Exact blockers (honest)

1. **Adult-compatible hosting / Vercel AUP** — explicit media may be restricted; verify before production explicit upload. Do not assume Vercel can host real explicit video.
2. **Licensed content** — current catalog + CSV/keyword drafts use **demo fixture media** only. Promotion to indexable requires real licensed HTTPS media + attested source/license/consent. No fake rights claims.
3. **Legal AV** — soft age gate is not legal age verification.
4. **Brand/domain** — VELAFOUR provisional; Callum production name until cleared.
5. **Semrush / partner creatives** — credential and contract gated.
6. **No merge** — owner approval + compliance clearance required. Vercel READY ≠ merge.
7. **Search Console** — owner must verify production property; agent cannot promise indexing.
8. **Non-demo catalog empty** — published rows remain `isDemo=true` (correct until licensed media + promotion).
9. **Issue #13 checkbox write** — agent GitHub token lacks `issues:write` (403). Proposal JSON left in acceptance evidence; owner should tick only verified items.
10. ~~Preview Neon admin login from this VM~~ — **resolved** via one-shot Vercel build with injected `ADMIN_*` (direct local→preview login still 401 without that password).

## Evidence paths

- `/cursor/stores/self/media/mvp-finish/acceptance/neon-publish-journey.json`
- `/cursor/stores/self/media/mvp-finish/acceptance/tip-44aa3b6-http.json`
- `/cursor/stores/self/media/mvp-finish/acceptance/watch4-*.png`
- `/cursor/stores/self/media/mvp-finish/acceptance/acceptance-evidence.json`
- Compliance: `docs/COMPLIANCE.md`
- Keyword workflow: `docs/KEYWORD-TO-PUBLISH-WORKFLOW.md`
