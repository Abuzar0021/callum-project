# Callum MVP — client handover (authoritative)

**Date:** 2026-12-04  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate — **keep open**; agent cannot mark checkboxes (`issues:write` 403)  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`  
**Current head SHA (exact):** `b9281dffba9b8395b785e51d3347b7524025d598`  
**Current tip READY deployment:** `dpl_73kyR7oj7ueCwL4TuChtxUMWZhco`  
**Owner merge of PR #14 into #9 (inherited):** `44aa3b6219ae07885daa8e95ffbcfadd0418e283`

This document scopes the **$5k working vertical slice**: premium adult video discovery with search, categories, playable sample streams, Watch 4, admin publish gates, honest demo labeling, and an indexation-ready SEO/legal pipeline. It is **not** a $50k platform promise.

## Live preview (current head)

| Surface | URL |
| --- | --- |
| Branch alias (preferred) | https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app |
| Exact tip READY (`b9281df` / `dpl_73kyR7oj…`) | https://callum-project-cc6l5955y-personalstock12-gmailcoms-projects.vercel.app |
| Production (main — not this PR) | https://callum-project-lemon.vercel.app |

Preview stays **noindex** / robots disallow (`X-Robots-Tag: noindex`, `robots.txt` Disallow `/`). Production naming remains Callum until brand clearance.

## What the vertical slice does

1. **Home** — people-led hero, Featured picks (DEMO imagery), category chips, catalog shelf.
2. **Search** — query + category filter against Neon.
3. **Categories** — `/categories` index from Neon; `/category/[slug]` shelves; nav points at `/categories`.
4. **Video detail** — playable approved sample stream; DEMO badge; duration matches media (~4s loops); Open in watch grid → `/watch?slug=…`.
5. **Watch 4** — 2×2 selectable slots; unmute one mutes others; library pickers; persistence/reset.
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

## VERIFIED on current head `b9281df` (2026-12-04)

These checks were run against the **exact** tip deployment `dpl_73kyR7oj7ueCwL4TuChtxUMWZhco` / branch alias. Secrets were never logged.

### Neon authenticated reversible journey — PASS (current head)

One-shot `dpl_2Lr6HG4fsRREqpnsZwdSr1kCtVD8` executed `scripts/neon-publish-journey.mjs` against  
`https://callum-project-cc6l5955y-personalstock12-gmailcoms-projects.vercel.app` with injected Vercel `ADMIN_*`.

Evidence: `/cursor/stores/self/media/mvp-finish/acceptance/neon-publish-journey-b9281df.json`

**PASS:** login → keyword → draft (`isDemo`) → editor → rights/consent → moderate → promote **409 blocked** (`/media/demo`) → enqueue → publish → detail **noindex** + canonical → search hit → sitemap **excludes** slug → unpublish → **404** → robots `Disallow: /`.

### HTTP + authz (current head)

Evidence: `/cursor/stores/self/media/mvp-finish/acceptance/http-b9281df.json`

| Check | Alias | Tip deploy |
| --- | --- | --- |
| `GET /` `/categories` `/search` `/video/amber-room-study` `/watch?slug=amber-room-study` `/robots.txt` `/sitemap.xml` `/video-sitemap.xml` `/admin/login` | **200** + `X-Robots-Tag: noindex` | **200** + `noindex` |
| robots `Disallow: /` | **yes** | **yes** |
| Unauth `POST /api/admin/keywords` | **401** | **401** |
| Unauth `PATCH /api/admin/video/not-a-real-record` | **401** | **401** |

Canonical present on categories/search/video/watch/admin login pages (SITE_URL host). Home relies on header `X-Robots-Tag: noindex` (preview).

### Screenshots (current head, age dialog dismissed)

Evidence index: `/cursor/stores/self/media/mvp-finish/acceptance/screenshots-b9281df.json`  
Files: `b9281df-*-1440.png` and `b9281df-*-390.png` for home, categories, search, amber-room detail, watch?slug.

## Inherited prior evidence (not current head)

| Item | SHA / deploy | Notes |
| --- | --- | --- |
| PR #14 merge into #9 | `44aa3b6` | Owner merge; agent did not re-merge |
| First Neon journey PASS | tip under `453982b` / one-shot `dpl_7NeACd…` | Meaningful; superseded for acceptance by `neon-publish-journey-b9281df.json` |
| Local Vitest/Playwright | around promote API landing | **36/36** Vitest, **17/17** Playwright on that code line; not re-run on 2026-12-04 after env reset (no local `.env`/DB this session) |

## Exact blockers (honest)

1. **Adult-compatible hosting / Vercel AUP** — explicit media may be restricted; verify before production explicit upload.
2. **Licensed content** — catalog/CSV/keyword drafts use demo fixture media; promotion to indexable requires real licensed HTTPS media + attested source/license/consent.
3. **Legal AV** — soft age gate is not legal age verification.
4. **Brand/domain** — VELAFOUR provisional; Callum production name until cleared.
5. **Semrush / partner creatives** — credential and contract gated.
6. **No merge** — owner approval + compliance clearance required. Vercel READY ≠ merge.
7. **Search Console** — owner must verify production property.
8. **Issue #13 checkbox write** — agent GitHub token lacks `issues:write` (403). Do not tick without owner.

## Evidence directory

`/cursor/stores/self/media/mvp-finish/acceptance/`

- `neon-publish-journey-b9281df.json` — **current-head** Neon journey
- `http-b9281df.json` — **current-head** HTTP/401/noindex
- `screenshots-b9281df.json` + `b9281df-*.png` — **current-head** 1440/390
- `neon-publish-journey-preview.json` — inherited prior Neon PASS
- Compliance: `docs/COMPLIANCE.md`
- Keyword workflow: `docs/KEYWORD-TO-PUBLISH-WORKFLOW.md`
