# Callum MVP — client handover (authoritative)

**Date:** 2026-12-01  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`  
**SHA:**   

This document scopes the **$5k working vertical slice**: premium adult video discovery with search, categories, playable sample streams, Watch 4, admin publish gates, honest demo labeling, and an indexation-ready SEO/legal pipeline. It is **not** a $50k platform promise.

## Live preview

| Surface | URL |
| --- | --- |
| PR preview (VELAFOUR provisional) | https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app (updates after this push) |
| Branch alias | `https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app` |
| Production (main — not this PR) | `https://callum-project-lemon.vercel.app` |

Preview stays **noindex** / robots disallow. Production naming remains Callum until brand clearance.

## What the vertical slice does

1. **Home** — people-led hero, Featured picks (DEMO imagery), category chips, catalog shelf.  
2. **Search** — query + category filter against Neon.  
3. **Categories** — `/categories` index from Neon; `/category/[slug]` shelves.  
4. **Video detail** — playable approved sample stream; DEMO badge; duration matches media (~4s loops).  
5. **Watch 4** — 2×2 selectable slots, mute/play, library pickers.  
6. **Admin** — login; moderation/publish/queue/imports/keywords/ads. Explicit env bootstrap; re-seed never resets passwords.  
7. **SEO pipeline** — canonical/meta; VideoObject; sitemap + video-sitemap exclude draft/demo; Search Console handoff (no Indexing API automation).  
8. **Partner ads** — sponsored demo placement until signed creatives/permissions.  
9. **Semrush** — CSV/keyword workflow; live API only when `SEMRUSH_API_KEY` is set (else labeled demo metrics).

## Safe seed

```bash
# Required for first admin create — no hardcoded fallbacks
export ADMIN_EMAIL="you@example.com"
export ADMIN_PASSWORD="unique-strong-secret"   # ≥12 chars; not known defaults
export DATABASE_URL="postgresql://..."
npm run db:seed
```

- Existing admin: passwordHash/role are **not** overwritten.  
- Demo clips: `durationSeconds` synced to real ~4s MP4s; non-demo rows skipped.  
- Never log or paste passwords into chat/PRs.

## Publish a compliant sample (admin)

1. `/admin/login` with Vercel `ADMIN_EMAIL` / `ADMIN_PASSWORD` (never document the values).  
2. Create/import a title → moderation APPROVED + rights/age/consent gates.  
3. Publish → appears on public catalog; non-demo titles become sitemap-eligible in production.  
4. Demo fixtures remain labeled DEMO and stay out of production sitemaps / stay noindex when `isDemo`.

## Google Search Console (production handoff)

1. Verify the production domain property in Search Console.  
2. Submit `https://<production-host>/sitemap.xml`.  
3. Use URL Inspection → Request indexing for priority URLs as needed.  
4. Do **not** expect Callum to call Google’s Indexing API — that is out of scope and not implemented.  
5. Follow Google’s [explicit content guidelines](https://developers.google.com/search/docs/specialty/explicit/guidelines) and [recrawl docs](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

## Semrush / partner later

| Gate | How |
| --- | --- |
| Semrush live | Set `SEMRUSH_API_KEY` in Vercel; admin Keywords shows “live mode”. Without it: demo metrics only. |
| Partner ads | Supply signed placement + creatives; until then UI shows Sponsored + “Demo placement”. |
| Reddit / scraping | Phase 2 — commercial auth required; current connector is stub. |

## Phase 2 (out of $5k slice)

- Large-scale scraping / protected-source ingestion  
- Richer Candy.ai creative integration  
- Jurisdiction-grade AV vendors  
- Adult-compatible hosting migration if Vercel AUP blocks explicit media  
- Production brand/domain (VELAFOUR clearance)  
- Counsel-approved legal packets  

## Exact blockers (honest)

1. **Adult-compatible hosting / Vercel AUP** — explicit media may be restricted; verify before production explicit upload.  
2. **Legal AV** — soft age gate ≠ legal age verification.  
3. **Brand/domain** — VELAFOUR provisional; Callum production name until cleared.  
4. **Semrush / partner creatives** — credential and contract gated.  
5. **No merge** — owner approval + compliance clearance required.  
6. **Search Console** — owner must verify production property; agent cannot promise indexing.

## Evidence (this run)

- SHA: `8399e6681618a1d2b42aea4238da47e9a4f78a2a`
- Tests: tsc 0, eslint 0, vitest 25/25, Playwright 13/13
- HTTP: `/categories` 200; sitemap includes `/categories` and excludes demo video URLs; video-sitemap excludes demo; robots Disallow `/` on preview; amber detail `0:04` + noindex
- Screenshots: `/cursor/stores/self/media/mvp-finish/acceptance/`
- JSON: `/cursor/stores/self/media/mvp-finish/acceptance/acceptance-evidence.json`
- Compliance: `docs/COMPLIANCE.md`

**Note:** All current published catalog rows are `isDemo=true`, so production sitemaps correctly list **zero** video URLs until admin publishes a non-demo title.
