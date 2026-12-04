# Callum MVP — client handover (authoritative)

**Date:** 2026-12-04  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate — **keep open**; agent cannot mark checkboxes (`issues:write` 403)  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`

## Commit / deployment map (avoid ambiguous “tip”)

| Role | SHA | Deployment | Preview URL |
| --- | --- | --- | --- |
| **Current PR head (documentation-only handover stamp)** | `948f24f263ecc9b7e63bb9859f4c9ec9794241a4` | `dpl_45fVcSrYZrHWabjmvyvtkM7qkNzq` READY | https://callum-project-7470zkzri-personalstock12-gmailcoms-projects.vercel.app |
| **Latest application acceptance commit** (DB outage state for category/video routes) | `91c7820a6d9edb8ab3e43df1d699b04de5230f0b` | `dpl_E8RxVQP99Dtqw4SS6zmGSX1EZ4Dp` READY | https://callum-project-ovg5ffjb4-personalstock12-gmailcoms-projects.vercel.app |
| Neon journey application tip (inherited) | `5523d1f0727656df2749342d20ce5a6e0c23f55e` | `dpl_DzN5HKiUXYzB8Z3XqsDB65wzToLS` | https://callum-project-ji7pgegty-personalstock12-gmailcoms-projects.vercel.app |
| Embed allowlist application tip (inherited) | `e6adefca231c329935c670b3a585e896c11f0f06` | `dpl_EGY4P18gJgdntdiTPKLjox5SZGMh` | https://callum-project-llh2zjd6j-personalstock12-gmailcoms-projects.vercel.app |
| Previous handover-only stamp | `9a099bd3e6923f96fa62aaee7f979a2e6701ec8f` | `dpl_Dtm8at4Xcbn4F4aRFWdiSuERGATN` BUILDING when superseded | https://callum-project-drft51s3g-personalstock12-gmailcoms-projects.vercel.app |
| Earlier handover-only stamp | `074e5c45fd5f661cf0c08e09d5175e92fea0fddf` | `dpl_CTSFSvZztNVgoxmgrGKZ2ibr4sME` READY | https://callum-project-bohhpszfa-personalstock12-gmailcoms-projects.vercel.app |
| Earlier handover-only stamp | `e2fede9a4152acaf28fdeee207826122fc755551` | `dpl_F98FCdHsmtV6f4RDz2Ji9xx1LWNN` READY | https://callum-project-3sfy1s2y6-personalstock12-gmailcoms-projects.vercel.app |
| Earlier handover stamp | `fcac6796725175d70c91dbde511521e64d374a94` | `dpl_4G677WaAB8hLvtzLHbVDvV4QYUSZ` READY | https://callum-project-q7rw08d4m-personalstock12-gmailcoms-projects.vercel.app |
| Owner merge of PR #14 into #9 | `44aa3b6219ae07885daa8e95ffbcfadd0418e283` | — | — |

**Latest READY PR preview (documentation-only head):** https://callum-project-7470zkzri-personalstock12-gmailcoms-projects.vercel.app  
**Latest READY application preview containing sitemap source changes:** https://callum-project-geyxfa5zw-personalstock12-gmailcoms-projects.vercel.app

**Branch alias:** https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app  
**Production (main — not this PR):** https://callum-project-lemon.vercel.app

Preview stays **noindex** / robots disallow (`X-Robots-Tag: noindex`, `robots.txt` Disallow `/`).

## What the vertical slice does

1. **Home** — people-led hero, Featured picks (DEMO imagery), category chips, catalog shelf.
2. **Search** — query + category filter against Neon.
3. **Categories** — `/categories` index from Neon; `/category/[slug]` shelves; nav points at `/categories`.
4. **Video detail** — playable approved sample stream; DEMO badge; duration matches media (~4s loops); Open in watch grid → `/watch?slug=…`.
5. **Watch 4** — library exclusive mute; external embeds muted startup + provider-audio labelled; exact HTTPS host allowlists.
6. **Admin** — moderation/publish/unpublish/queue; promote gated; demo media never indexable.
7. **SEO** — canonical/meta; VideoObject; sitemaps exclude draft/demo/`/media/demo`; preview noindex.
8. **DB outage UX** — public catalog routes distinguish unconfigured / query error / successful empty or missing (see below).

## VERIFIED on application acceptance commit `91c7820` (2026-12-04)

### Category + video DB outage preservation

- Added `getPublishedVideoResult`, `getCategoryResult`, `relatedVideosResult` (plus existing `listPublishedVideosResult`).
- `resolveEntityResult` / `resolveListResult` map `readDb` into ready / missing / empty / unconfigured / error.
- `/category/[slug]` and `/video/[slug]` render retryable **Catalog unavailable** notices on query failure; genuine missing still **404**; empty category shelf stays an honest empty state.
- Metadata uses **noindex** on error/unconfigured (“temporarily unavailable”), not a false “not found” title.
- App Router pages cannot set HTTP 503 from RSC; outage responses remain **200 + clear UI + noindex** (honest limitation). Genuine missing paths return **404** (recorded in HTTP evidence).

### Tests recorded on this application commit

| Check | Result |
| --- | --- |
| Vitest | **54/54** (includes `db-page-state` + `videos-results`) |
| tsc / eslint (touched) / `npm run build` | **PASS** |
| Playwright vs READY `dpl_E8RxVQP…` | **17/17** |
| HTTP live category/video + missing 404 + noindex | `http-91c7820.json` in Cursor acceptance store |
| Screenshots 390/768/1440/1920 (Playwright; desktop app offline) | `screenshots-91c7820.json` / `91c7820-*.png` in Cursor acceptance store |

The test and screenshot artifacts above are recorded by Cursor in `/cursor/stores/self/media/mvp-finish/acceptance/`; they were not independently downloaded or visually re-inspected in this handover update.

## Inherited evidence (not re-run on `91c7820`)

| Item | SHA | Notes |
| --- | --- | --- |
| Neon reversible journey | `5523d1f` | `neon-publish-journey-5523d1f.json` — PASS; not re-run after this DB UX commit |
| Embed host allowlist + mute | `e6adefc` | Vitest/Playwright on that head; Watch 4 screenshots `e6adefc-watch4-*.png` |
| Older Neon PASS | `b9281df` | Superseded by `5523d1f` |

## Exact blockers (honest)

1. Adult-compatible hosting / Vercel AUP for explicit production.
2. Licensed non-demo media required for indexable catalog.
3. Soft age gate ≠ legal age verification.
4. Brand/domain / Search Console / Semrush / partner permissions — external.
5. **No merge** without owner approval. READY ≠ merge.
6. Issue #13 remains unchecked; this automation cannot update it with current GitHub permissions.

## Next steps

1. Owner/legal: approve a hosting provider whose written acceptable-use terms permit the intended adult content before any explicit upload.
2. Supply licensed, consent-documented media and complete rights/source records; keep all demo media non-indexable.
3. Obtain jurisdiction-specific age-verification and moderation/takedown requirements; do not treat the current soft gate or boolean claims as legal assurance.
4. Approve final brand/trademark/domain and partner creative/placement terms.
5. After those approvals, run production-only content/SEO validation and obtain owner approval before merge, domain changes, or indexing.

## Evidence directory

`/cursor/stores/self/media/mvp-finish/acceptance/`

## Sitemap reliability change — current application commit `c9be1c7` (2026-12-04)

The current PR head is **`c9be1c7752a9782e3588560c01ee692af768d439`**. Vercel deployment **`dpl_54giVM5PPRYeURbVgGRRYpQg4xXM`** is **READY** for that exact application commit: https://callum-project-geyxfa5zw-personalstock12-gmailcoms-projects.vercel.app . This is newer than the prior `65c2298` handover stamp and the earlier `91c7820` app-acceptance deployment.

### Source change inspected at `c9be1c7`

- `src/lib/videos.ts` exports `listIndexableVideosResult()`, preserving the `ok | unconfigured | error` database state. The fallback-to-empty helper remains for non-critical catalog UI only.
- `src/app/sitemap.ts` uses `listCategoriesResult()` and `listIndexableVideosResult()`; it is request-dynamic and throws a sanitized error for any non-ok result rather than emitting a static-only sitemap.
- `src/app/video-sitemap.xml/route.ts` returns a sanitized HTTP 503, `Cache-Control: no-store`, and `X-Robots-Tag: noindex, nofollow` for non-ok DB results; XML is emitted only for successful queries.
- Query excludes drafts, unapproved content, demo records and demo media paths at the database query layer.

### Verification status — not yet accepted

The source change and READY deployment are confirmed, but no sitemap-specific regression-test result or live HTTP response was available in this run. Direct retrieval of `/robots.txt`, `/sitemap.xml`, and `/video-sitemap.xml` from the exact READY deployment failed in the connected browser retrieval service. Do **not** treat READY as proof of endpoint behavior. Required next checks: unit tests for successful empty catalog, DB error, unconfigured DB, and demo/draft exclusion on both sitemap surfaces; exact-deployment HTTP checks for both sitemap endpoints and robots; verify staging remains noindex and production URLs are not leaked into preview XML.

**Current branch alias:** https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app . **Issue #13 remains open and unticked; PR #9 remains unmerged.** The connected desktop is offline, so no fresh local browser screenshots were captured.


## Current verification snapshot — 2026-12-05

- **Current PR head:** `1d6cbc0e2e5e6123d6cd0be8aa1c8872804c6016` (documentation-only).
- **Latest READY deployment:** `dpl_66aHgeq31SbAt3uvCMqnEKa4yEa7`, commit `1d6cbc0`: https://callum-project-g9wnho3hu-personalstock12-gmailcoms-projects.vercel.app
- **Latest READY application commit with sitemap reliability source changes:** `c9be1c7752a9782e3588560c01ee692af768d439`, deployment `dpl_54giVM5PPRYeURbVgGRRYpQg4xXM`: https://callum-project-geyxfa5zw-personalstock12-gmailcoms-projects.vercel.app
- **Source inspection:** confirmed `listIndexableVideosResult()` preserves DB status; `sitemap.ts` no longer catches DB errors into static-only routes; `video-sitemap.xml` returns sanitized 503/no-store/noindex on non-ok DB results.
- **Still unverified:** no sitemap-specific regression-test result has been supplied; live requests to `/robots.txt`, `/sitemap.xml`, `/video-sitemap.xml`, and `/` could not be retrieved from this environment (Vercel preview URLs inaccessible to the connected browser/web retrieval). Therefore no HTTP status/header/body or visual screenshot acceptance is claimed for this snapshot.
- **Issue #13:** remains open and unticked. **PR #9:** open, unmerged. Staging noindex and production settings unchanged.

The earlier “Current PR head” row above is synchronized to the actual GitHub head as of this snapshot. The historical application acceptance results remain tied to their exact older commits and must not be represented as tests of the current PR head.


## Current PR/deployment snapshot — 2026-12-05 01:12 PKT

- GitHub PR #9 current head verified from PR metadata: `948f24f263ecc9b7e63bb9859f4c9ec9794241a4` (handover-only change).
- Exact matching Vercel deployment: `dpl_45fVcSrYZrHWabjmvyvtkM7qkNzq`, READY; preview: https://callum-project-7470zkzri-personalstock12-gmailcoms-projects.vercel.app
- Latest sitemap application source remains commit `c9be1c7752a9782e3588560c01ee692af768d439`, deployment `dpl_54giVM5PPRYeURbVgGRRYpQg4xXM`, READY. It is an ancestor of the documentation-only head, not a newly tested application revision.
- PR review threads: the cross-platform lockfile and DB outage/empty-state findings are marked resolved; no new submitted approval review is recorded. The release issue remains open and every gate remains unchecked.
- New source-level concern: `src/lib/site.ts` currently selects `process.env.SITE_URL` before considering whether this is a preview. If the Vercel Preview environment inherits the production SITE_URL, preview sitemap absolute URLs can point at production despite preview robots disallowing crawling. This needs an explicit preview-origin policy and a test that the generated preview sitemap never emits the production origin.
- Sitemap regression tests and exact deployed HTTP assertions remain unverified. Do not count Vercel READY as endpoint acceptance.


## Preview-origin isolation correction — 2026-12-05 02:18 PKT

- Application change: `src/lib/site.ts` now uses the validated `https://${VERCEL_URL}` hostname for Vercel Preview deployments and does not consult `SITE_URL` in Preview. Missing or malformed preview hostnames fail closed instead of generating production or localhost canonicals. Production `SITE_URL` and local-development behavior are unchanged.
- Added `src/lib/site.test.ts` with five focused cases: preview with production SITE_URL, missing preview hostname, malformed hostname, production SITE_URL, and local development fallback.
- Commits: `4641802c297952669417bf12a9a457db90e387d8` (source) and `981bb69b2e431fc1baec52ddcbe7d2eddc44fe58` (tests).
- **Not yet verified:** these new tests have not been executed in this environment; no fresh typecheck/lint/build/Vitest/Playwright run is claimed. Vercel deployment and live HTTP checks for this exact source commit are pending. Keep issue #13 unchanged until those checks pass.
- Existing sitemap application source remains `c9be1c7`; sitemap-specific regression tests and exact deployed endpoint HTTP evidence remain outstanding. Preview must remain noindex.


## Preview-origin correction build follow-up — 2026-12-05 02:18 PKT

- The first direct source edit `4641802c297952669417bf12a9a457db90e387d8` produced an invalid escaped regex in `absoluteUrl()`; Vercel deployment `dpl_9ZKBiRrpffJR8Bgj5xXLzQoyyu9g` failed during Next.js parsing at `src/lib/site.ts:52`. This is a real failed build and is retained in the record.
- Corrected source is now `5ec6363e7d0d2b773a0bc82036c75fef0ed2aab6`; `absoluteUrl()` uses valid `replace(/\\/$/, "")` syntax. Candidate deployment `dpl_Hqn8FW4sctiDAat5UKjBUGKMdkq5` was BUILDING at the last check. Do not treat it as READY until Vercel confirms.
- Focused origin tests remain in `src/lib/site.test.ts` at `981bb69b2e431fc1baec52ddcbe7d2eddc44fe58`; execution is pending. The current handover commit is being advanced separately and is not an application-test result.
- Live preview retrieval of `/robots.txt`, `/sitemap.xml`, and `/video-sitemap.xml` also failed through the available browser retrieval service. No HTTP assertions or screenshot acceptance are claimed. Desktop Commander device `DESKTOP-1VQGLIP` is offline.
