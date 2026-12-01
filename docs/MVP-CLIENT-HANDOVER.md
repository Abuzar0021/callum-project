# Callum MVP — client handover (authoritative)

**Date:** 2026-12-01  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate — **keep open** until independent evidence supports each checkbox  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`  
**Verified deploy SHA:** `59026a2a7ee5a86a439ca0cc354c5aeeecba48ab`  
**(This handover stamp may land as tip+1; trust the verified deploy SHA above for preview/acceptance.)**

This document scopes the **$5k working vertical slice**: premium adult video discovery with search, categories, playable sample streams, Watch 4, admin publish gates, honest demo labeling, and an indexation-ready SEO/legal pipeline. It is **not** a $50k platform promise.

## Live preview

| Surface | URL |
| --- | --- |
| Branch alias (preferred) | https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app |
| Tip READY deployment (`59026a2`) | https://callum-project-dpv574j5u-personalstock12-gmailcoms-projects.vercel.app |
| Production (main — not this PR) | https://callum-project-lemon.vercel.app |

Preview stays **noindex** / robots disallow (`X-Robots-Tag: noindex`, `robots.txt` Disallow `/`). Production naming remains Callum until brand clearance.

## What the vertical slice does

1. **Home** — people-led hero, Featured picks (DEMO imagery), category chips, catalog shelf.
2. **Search** — query + category filter against Neon.
3. **Categories** — `/categories` index from Neon; `/category/[slug]` shelves; nav points at `/categories`.
4. **Video detail** — playable approved sample stream; DEMO badge; duration matches media (~4s loops); Open in watch grid → `/watch?slug=…`.
5. **Watch 4** — 2×2 selectable slots; unmute one mutes others; library pickers; persistence/reset.
6. **Admin** — login; moderation/publish/**unpublish**/queue/imports/keywords/ads. Explicit env bootstrap; re-seed never resets passwords.
7. **SEO pipeline** — canonical/meta; VideoObject; sitemap + video-sitemap exclude draft/demo; preview `pageMetadata` defaults noindex; Search Console handoff (no Indexing API automation).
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
2. Create/import a title, then set moderation APPROVED and rights/age/consent gates.
3. Publish from the queue — appears on public catalog; **non-demo** titles become sitemap-eligible in production.
4. **Unpublish** from the queue returns the title to `UNPUBLISHED` and drops public/sitemap eligibility.
5. Demo fixtures remain labeled DEMO and stay out of production sitemaps / stay noindex when `isDemo`.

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
- Richer admin title/SEO editor UI; keyword → auto draft page generator

## Exact blockers (honest)

1. **Adult-compatible hosting / Vercel AUP** — explicit media may be restricted; verify before production explicit upload.
2. **Legal AV** — soft age gate is not legal age verification.
3. **Brand/domain** — VELAFOUR provisional; Callum production name until cleared.
4. **Semrush / partner creatives** — credential and contract gated.
5. **No merge** — owner approval + compliance clearance required. Vercel READY ≠ merge.
6. **Search Console** — owner must verify production property; agent cannot promise indexing.
7. **Non-demo catalog empty** — all current published rows are `isDemo=true`, so production video sitemaps correctly contain zero video URLs until admin publishes a non-demo title.
8. **Independent verification still open** — full authenticated create→moderate→publish→unpublish→sitemap against Neon; slot-level pause/loop browser proof; keyword CSV→draft→publish; rich SEO editor; full multi-breakpoint journey E2E beyond smoke.

## Evidence (re-run on tip `59026a2`)

- Verified deploy SHA: `59026a2a7ee5a86a439ca0cc354c5aeeecba48ab`
- Tests (re-run this handoff): tsc 0, eslint 0, **vitest 27/27**, **Playwright 13/13** (includes `/categories` index + nav → `/categories`, duration vs media)
- HTTP on tip READY: `/`, `/categories`, `/category/editorial`, `/search`, `/trending`, `/watch`, `/video/amber-room-study`, `/admin/login`, `/robots.txt`, `/sitemap.xml`, `/video-sitemap.xml` → 200; preview `X-Robots-Tag: noindex`; no stale `14:02`
- Screenshots: `/cursor/stores/self/media/mvp-finish/acceptance/`
- JSON: `/cursor/stores/self/media/mvp-finish/acceptance/acceptance-evidence.json`
- Compliance: `docs/COMPLIANCE.md`
- Audit reconciliation: `/cursor/stores/self/internal/issue-13-audit-reconciliation.md`
