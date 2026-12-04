# Callum MVP — client handover (authoritative)

**Date:** 2026-12-04  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate — **keep open**; agent cannot mark checkboxes (`issues:write` 403)  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`  
**Current head SHA (exact):** `5523d1f0727656df2749342d20ce5a6e0c23f55e`  
**App acceptance SHA (embed allowlist):** `e6adefca231c329935c670b3a585e896c11f0f06`  
**Current tip READY deployment:** `dpl_DzN5HKiUXYzB8Z3XqsDB65wzToLS`  
**Owner merge of PR #14 into #9 (inherited):** `44aa3b6219ae07885daa8e95ffbcfadd0418e283`

This document scopes the **$5k working vertical slice**: premium adult video discovery with search, categories, playable sample streams, Watch 4, admin publish gates, honest demo labeling, and an indexation-ready SEO/legal pipeline. It is **not** a $50k platform promise.

## Live preview (current head)

| Surface | URL |
| --- | --- |
| Branch alias (preferred) | https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app |
| Exact tip READY (`5523d1f` / `dpl_DzN5HKi…`) | https://callum-project-ji7pgegty-personalstock12-gmailcoms-projects.vercel.app |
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

## VERIFIED on current tip `5523d1f` (2026-12-04)

### Neon reversible journey (fresh on this tip)

Against tip READY `dpl_DzN5HKi…` via Vercel one-shot `dpl_BYSCSYWH…` (ADMIN_* injected in build; secrets not logged):

login → keyword → draft → editor → rights/consent → moderate → promote **409 blocked** for `/media/demo` → enqueue → publish → search/canonical (demo excluded from sitemap) → unpublish → detail **404**.

| Field | Value (redacted) |
| --- | --- |
| videoId | `cmx8xh4gh0002mu02ilkblkf8` |
| slug | `keyword-draft-qa-editorial-sample-mx8xgy1n-us` |
| Evidence | `neon-publish-journey-5523d1f.json` |

### HTTP / noindex / auth (fresh)

| Path | Status | X-Robots-Tag |
| --- | --- | --- |
| `/`, `/categories`, `/search`, `/watch?slug=amber-room-study`, `/video/amber-room-study` | 200 | noindex |
| `/robots.txt`, `/sitemap.xml`, `/video-sitemap.xml` | 200 | noindex |
| Unauth admin POST/PATCH (`/api/admin/keywords`, `/api/admin/video/…`, `/api/admin/publish`) | **401** | — |

Evidence: `http-5523d1f.json`.

### Duration match (fresh)

| Source | Value |
| --- | --- |
| Playable clip `amber-room.mp4` (ffprobe) | **4.000 s** |
| VideoObject JSON-LD on `/video/amber-room-study` | **PT0M4S** |

### Screenshots

**Not re-captured** this pass (desktop offline). Prior Watch 4 shots remain under `e6adefc-watch4-*.png`.

## Inherited prior evidence (not re-run on `5523d1f`)

| Item | SHA / deploy | Notes |
| --- | --- | --- |
| Embed host allowlist + mute assertions | `e6adefc` / `dpl_EGY4P18g…` | Vitest **40/40**, Playwright **17/17**, Watch 4 screenshots |
| Older Neon journey | `b9281df` | Superseded by fresh `5523d1f` PASS above |
| Owner mute/label commits | `170e186` → `5b5ef1f` | Mute startup + provider-audio UI |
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
