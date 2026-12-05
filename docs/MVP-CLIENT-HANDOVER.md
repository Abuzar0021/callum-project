# Callum MVP — client handover (authoritative)

> **Live reconciliation — 2026-12-05:** PR #9 head is `ad200e5e227abee4bca4808bbaa1f1dc148b45cb` (docs + browser-audit script stamp). Browser UI audit ran against READY `dpl_FfPXnKN8smgjc2xVj4g8BDRC4a9T` / https://callum-project-r1c8fszt0-personalstock12-gmailcoms-projects.vercel.app (`9f9208c`). Docs tip deployment: `dpl_5GBY3KfzbDKHmK55QqE9HyV3gSGQ` / https://callum-project-jz68cp5b7-personalstock12-gmailcoms-projects.vercel.app. Latest verified application-code revision remains `5bde2046b3bf0c205268c55b904a2b636d11fcae` / `dpl_62crcP4…`. Neon publish half still blocked (no owner-cleared asset). Issue #13 unchecked; PR unmerged.

**Date:** 2026-12-04  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate — **keep open**; agent cannot mark checkboxes (`issues:write` 403)  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`

## Commit / deployment map (avoid ambiguous “tip”)

| Role | SHA | Deployment | Preview URL |
| --- | --- | --- | --- |
| **Current PR head** (browser-audit script + handover stamp) | `ad200e5e227abee4bca4808bbaa1f1dc148b45cb` | `dpl_5GBY3KfzbDKHmK55QqE9HyV3gSGQ` READY | https://callum-project-jz68cp5b7-personalstock12-gmailcoms-projects.vercel.app |
| Browser-audit target (fresh captures) | `9f9208cfa8b8563794472b43c1d90b4b69c1701a` | `dpl_FfPXnKN8smgjc2xVj4g8BDRC4a9T` READY | https://callum-project-r1c8fszt0-personalstock12-gmailcoms-projects.vercel.app |
| Browser-audit script commit | `cddc802c26a63f099239352c27c7bace7bfcf2aa` | `dpl_844GMTfR6Akfd7toEg5pri7hTj5p` | https://callum-project-3hqjqgo2t-personalstock12-gmailcoms-projects.vercel.app |
| Prior docs head | `63347f18d081c49ee8a4cee56fa258e00c183e43` | `dpl_GfApBXPFVL2jGL2FxTGUi9qC43pr` READY | https://callum-project-l6bhylmgz-personalstock12-gmailcoms-projects.vercel.app |
| Neon release-gate audit script | `06ee726c2e83c8360d7f3640ef7f855e195eb495` | oneshot `dpl_Fy2gAnSQbco2RaxVZg8oEV6rEu4r` | against `5bde204` preview |
| **Verified application commit** (video-sitemap `content_loc` / `player_loc` allowlist policy) | `5bde2046b3bf0c205268c55b904a2b636d11fcae` | `dpl_62crcP4cZvkGoiLKbXS4aKwmUjqL` READY | https://callum-project-8x58fnivt-personalstock12-gmailcoms-projects.vercel.app |
| Prior doc tip (pre-locator fix) | `78bec85480e463d1b988eb714d2dd6c090ba606b` | `dpl_5pEbcb…` READY | docs-only ancestor |
| **Verified application commit** (preview-origin + sitemap tests + empty SITE_URL fallback) | `bd2357f6acc056b60274431da2f7d30105bfb077` | `dpl_Bj7f4PzpbMYnQoyUgKejxBt3u5nW` READY | https://callum-project-j5aocnfhe-personalstock12-gmailcoms-projects.vercel.app |
| Owner preview-origin source | `4641802c297952669417bf12a9a457db90e387d8` | (build failed: regex typo; fixed downstream) | — |
| Owner preview-origin tests | `981bb69b2e431fc1baec52ddcbe7d2eddc44fe58` | — | — |
| Owner build restore (no template literals in site helpers) | `5ec6363e7d0d2b773a0bc82036c75fef0ed2aab6` | `dpl_Hqn8FW4sctiDAat5UKjBUGKMdkq5` READY | https://callum-project-r297jp4ld-personalstock12-gmailcoms-projects.vercel.app |
| Sitemap reliability application source | `c9be1c7752a9782e3588560c01ee692af768d439` | `dpl_54giVM5PPRYeURbVgGRRYpQg4xXM` | https://callum-project-geyxfa5zw-personalstock12-gmailcoms-projects.vercel.app |
| Category/video DB outage acceptance | `91c7820a6d9edb8ab3e43df1d699b04de5230f0b` | `dpl_E8RxVQP99Dtqw4SS6zmGSX1EZ4Dp` | https://callum-project-ovg5ffjb4-personalstock12-gmailcoms-projects.vercel.app |
| Neon journey | `5523d1f0727656df2749342d20ce5a6e0c23f55e` | `dpl_DzN5HKi…` | inherited PASS |
| Embed allowlist | `e6adefca231c329935c670b3a585e896c11f0f06` | `dpl_EGY4P18g…` | inherited |

**Branch alias:** https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app  
**Production (main — not this PR):** https://callum-project-lemon.vercel.app

Preview stays **noindex** / robots `Disallow: /`.

## VERIFIED on application commit `5bde204` / `dpl_62crcP4…` (2026-12-05)

### Video sitemap locator policy (application change)

- Env: `VIDEO_SITEMAP_CONTENT_HOSTS` (hostname-only, comma-separated). Documented in `.env.example`. **Fail closed** when unset/empty — no `content_loc`.
- `content_loc`: HTTPS only, exact allowlisted hostname, pathname ends in `.mp4` / `.webm`; rejects HTTP, credentials, non-default ports, unknown hosts, unsupported extensions, relative paths.
- `player_loc`: only when existing `parseExternalSource` proves YouTube/Vimeo; never inferred from a generic MP4 `streamUrl`.
- Thumbnail: HTTPS absolute or safe relative path resolved against canonical origin.
- XML-escape page `loc`, thumbnail, locator, title, description.
- Rows without either locator are omitted; demo-only catalog still yields **successful empty** `<urlset>` (not 503).

### Tests / build on this application commit

| Check | Result |
| --- | --- |
| Focused locator + sitemap surface Vitest | **25/25** |
| Full Vitest | **91/91** |
| tsc / eslint (touched) / `npm run build` | **PASS** |
| Playwright vs READY preview | **17/17** |
| HTTP `/`, `/robots.txt`, `/sitemap.xml`, `/video-sitemap.xml` | `http-5bde204.json` — 200, noindex; robots `Disallow: /`; sitemap locs on preview host; video-sitemap empty urlset |

### Live HTTP highlights (`dpl_62crcP4…`)

- `/robots.txt` = `User-Agent: * Disallow: /` + `X-Robots-Tag: noindex`
- `/sitemap.xml` = preview-host locs only (no production lemon / no `/media/demo` video locs)
- `/video-sitemap.xml` = successful empty video set (demo catalog + absent content-host allowlist) — **not** a 503

## Neon release-gate re-run on Preview (2026-12-05) — STOPPED BEFORE PUBLISH

Target app preview: `5bde204` / `dpl_62crcP4…`. Audit script SHA: `06ee726`. One-shot: `dpl_Fy2gAnSQbco2RaxVZg8oEV6rEu4r` (READY). Evidence: `neon-release-gate-audit-06ee726.json`. Secrets not logged; project `buildCommand` restored to auto-detect.

### Preview DB / schema (no secret values)

- Neon integration env keys present on Preview/Production: `DATABASE_URL`, `POSTGRES_PRISMA_URL`, `NEON_PROJECT_ID` (and related Postgres keys). Values intentionally not retrieved.
- Connectivity: `SELECT 1` **OK** on the Preview Neon store during the one-shot.
- Seed counts: users=1, admins=1, categories=4, keywords=12, videos=13, publishedDemo=8, **publishedNonDemo=0**, **indexableNonDemo=0**, sources=3.

### Verified without inventing clearance

| Check | Result |
| --- | --- |
| Admin bootstrap / repeat-seed | **PASS** — `hashUnchanged` + `roleUnchanged`; second ensure did not create |
| Unauth admin API | **401** |
| Admin login | **200** (cookie set; credentials not logged) |
| Keyword CSV empty payload | **400** |
| Keyword CSV import + DB persistence | **200**, imported=1, source=`csv`, then deleted |
| Unique unpublished QA draft create/edit | **200** then **deleted** (`videoId` `cmxa1cluq…`, cleaned up) |
| Preview robots | `Disallow: /` |
| Rights-review → publish → sitemap | **NOT RUN** |

### Honest stop condition

No owner-supplied non-explicit test asset with verifiable rights/consent/age documentation exists in-repo or on Preview (`docs/ASSET-INVENTORY.md` still unchecked for real media inventory). Seed `/media/demo` fixtures and synthetic consent flags are **not** legal clearance. Per owner instruction, stopped before rights-review/publish.

**Owner artifact needed to complete the publish half of the gate:** HTTPS non-explicit test media URL + rights packet + consent/age attestation for that exact asset + explicit authorization to attach it to a reversible Preview QA record.

Inherited `5523d1f` demo-media journey PASS remains historical only and is **not** this release-gate completion.

## Deployed browser UI audit — tip `9f9208c` / `dpl_FfPXnKN…` (2026-12-05)

Fresh Playwright chromium captures against the tip READY preview (share-auth). **Not** reused ancestor screenshots. Age dialog dismissed via **Enter** before each route. Evidence under `/cursor/stores/self/media/mvp-finish/acceptance/browser-ui-audit/`.

| Check | Result |
| --- | --- |
| Viewports | **390 / 768 / 1440 / 1920** — 28 full-page PNGs (home, search, categories, category/editorial, video/amber-room-study, Watch 4, admin/login) |
| Console errors | **0** |
| Broken images | **0** |
| Horizontal overflow | **0** |
| Demo duration labels | media **4s** ↔ UI **0:04** ↔ JSON-LD **PT0M4S** (all four viewports); no PT14M |
| Watch 4 keyboard | Space/Enter toggles Loop `aria-pressed` |
| Playwright smoke vs tip READY | **17/17** (`playwright-smoke-9f9208c.txt`) |
| Raw audit log | `raw-output-9f9208c.txt` + `browser-ui-audit-latest.json` |

Script: `scripts/browser-ui-audit.mjs`. No #13 ticks; no publish; staging noindex retained.

## Historical VERIFIED on application commit `bd2357f` / `dpl_Bj7f4Pz…` (2026-12-04)

### Preview origin isolation

- Preview uses validated `https://${VERCEL_URL}` only; ignores inherited production `SITE_URL`.
- Missing/malformed preview host fails closed.
- Empty `SITE_URL` in local/dev falls back to `http://localhost:3000` (required by owner site tests).

### Sitemap surfaces

- `listIndexableVideosResult` + `listCategoriesResult` drive sitemaps; non-ok throws / returns **503** (video-sitemap) with sanitized text (no Prisma/SQL leakage).
- Demo/draft/`/media/demo` excluded at query layer; live sitemap has **no** amber-room / media/demo locs.
- Absolute locs use **preview deployment hostname**, not production `SITE_URL` / lemon.

### Tests on this application commit

| Check | Result |
| --- | --- |
| Focused `site.test.ts` | **5/5** |
| Sitemap surface tests | **9** (ok+empty, error, unconfigured, inclusion, exclusion contract, sanitized failures) |
| Full Vitest | **68/68** |
| tsc / eslint (touched) / `npm run build` | **PASS** |
| Playwright vs READY | **17/17** (picker focus assertion uses Tab after Close autofocus) |
| HTTP `/`, `/robots.txt`, `/sitemap.xml`, `/video-sitemap.xml` | `http-bd2357f.json` — 200, noindex, preview host locs, robots Disallow `/` |
| Screenshots 390/768/1440/1920 after age gate | `screenshots-bd2357f.json` / `bd2357f-*.png` |

### Live HTTP highlights (`dpl_Bj7f4Pz…`)

- `/` canonical = preview host; `X-Robots-Tag: noindex`
- `/robots.txt` = `User-Agent: * Disallow: /`
- `/sitemap.xml` = 13 locs, **all** on preview host; no production markers; no demo media paths
- `/video-sitemap.xml` = successful empty video set (only demo catalog published) — **not** a 503

## Inherited (not re-run on `bd2357f`)

| Item | SHA | Notes |
| --- | --- | --- |
| Neon reversible journey | `5523d1f` | PASS evidence retained |
| Category/video DB outage UX | `91c7820` | prior acceptance |
| Embed host allowlist | `e6adefc` | prior acceptance |

## Exact blockers (honest)

1. Adult-compatible hosting / Vercel AUP for explicit production.
2. Licensed non-demo media required for indexable catalog (video-sitemap currently empty of videos by design while only demo titles are published).
3. Soft age gate ≠ legal AV.
4. Brand/domain / Search Console / Semrush / partner — external.
5. **No merge** without owner approval. READY ≠ merge.
6. Issue #13 unchecked.

## Evidence directory

`/cursor/stores/self/media/mvp-finish/acceptance/`


---

## Current verification addendum — 2026-12-05 (supersedes the older “current head” row above)

**Current PR #9 head:** `8f37f66cea8e8c4976d2c464e87be896fce82737`  
**Current Vercel deployment:** `dpl_A4CuFGXtSZN9CvGFtzwUFaewynJQ` — **READY**  
**Exact preview URL:** https://callum-project-f7owvpyzy-personalstock12-gmailcoms-projects.vercel.app  
**Branch alias:** https://callum-project-git-cu-978cb4-personalstock12-gmailcoms-projects.vercel.app

### What is newly implemented

- `src/lib/site.ts` now fails closed when `VERCEL_ENV=production` and `SITE_URL` is missing/blank or invalid. It requires HTTPS, rejects credentials, non-default ports, path/query/hash, and no longer falls back to localhost in production.
- Preview canonical origin continues to derive only from validated `VERCEL_URL`; production `SITE_URL` is not used for preview URLs.
- Local/development retains the localhost fallback.
- `src/lib/site.test.ts` now includes production missing/blank, malformed, HTTP, credentials, path and query rejection cases plus valid production, preview and local cases.

### Evidence status for this exact head

| Check | Status | Evidence / limitation |
| --- | --- | --- |
| GitHub PR head | **Verified** | PR API reports exact SHA above |
| Vercel deployment | **READY** | Deployment API reports READY and exact Git SHA; build logs show Prisma generation and Next build start |
| Unit tests on exact head | **Not independently verified in this run** | No GitHub Actions runs returned for this SHA; do not inherit 68/68 from ancestor `bd2357f` |
| TypeScript / ESLint / Playwright on exact head | **Not independently verified in this run** | Earlier ancestor evidence remains historical only |
| Live HTTP / robots / sitemap on exact head | **Not verified** | Browser retrieval could not access this Vercel hostname during this run |
| Current 390/768/1440/1920 screenshots | **Not verified** | Desktop Commander `DESKTOP-1VQGLIP` is offline |
| Neon credentials-backed rights-reviewed publish/unpublish | **BLOCKED / pending** | Issue #13 owner-authored comment explicitly says the real create → moderate/rights review → publish → search/canonical/sitemap → unpublish audit remains pending. Synthetic QA claims are not legal evidence. |

The older `bd2357f` test, HTTP and screenshot results in this document are retained as **historical evidence for that ancestor only**. They do not certify the new production-origin fail-closed changes at `8f37f66`.

### Release blockers remain

1. Real Neon credentials-backed publishing and unpublishing audit with genuine, authorized test records and documented rights review.
2. Licensed non-demo media, model/performer releases and consent provenance.
3. Legally adequate age verification and jurisdiction-specific compliance; a soft age dialog is not age assurance.
4. Written adult-compatible hosting approval; do not assume Vercel permits explicit material.
5. Final brand/trademark/domain clearance and owner approval before any production merge or domain change.
6. Semrush, Candy.ai placement/creative permissions, and Search Console credentials/ownership as applicable.

**Release posture:** PR #9 remains unmerged; issue #13 remains open; staging remains noindex. No production variables, domains, billing or public indexing were changed. A Vercel READY state proves deployment completion only, not functional or legal acceptance.


---

## Current verification addendum — 2026-12-05 07:53 PKT (supersedes earlier “current head” rows)

**PR #9 head:** `f952f4d4f58b6a96a47d7eb0665f524cd6db82c0`  
**Latest Vercel preview:** `dpl_CY16DFJ6ryWyMPV3ZRJ29GJwJiuB` — **READY**  
**Exact preview URL:** https://callum-project-2po8i00wp-personalstock12-gmailcoms-projects.vercel.app  
**Branch:** `cursor/velafour-design-implementation-8094`

### Current source review

- Re-fetched `src/app/video-sitemap.xml/route.ts` and `src/lib/videos.ts` from the current branch. Database errors still fail safely (503/no-store/noindex); demo/draft/unapproved records are excluded at query level.
- The current video sitemap route does not emit `video:content_loc` or `video:player_loc`. The current handover/PR evidence says the live sitemap is intentionally empty because only demo titles are published. **An empty video sitemap is not itself a defect in this demo-only state.** Before any eligible non-demo video is included, the route must require exactly one valid Google video locator: a verified direct media file URL or a supported player/embed URL. Do not treat arbitrary `streamUrl` as a direct media file; do not emit a record with neither locator. Add provider-aware tests and retain the demo/rights exclusions. No licensed non-demo media is currently evidenced.
- Re-fetched `src/app/robots.ts`: non-production preview returns `Disallow: /`; production allows crawling except admin/API and points to the canonical sitemap. No settings were changed.

### Deployment and test evidence

- Vercel reports the exact current PR head `f952f4d` deployment READY. This is deployment/build status only.
- GitHub Actions query for pull-request workflow runs on this exact SHA returned no runs.
- Direct browser retrieval of this preview's `/robots.txt`, `/sitemap.xml`, and `/video-sitemap.xml` failed in this run; therefore no fresh HTTP status/header/body assertions are claimed.
- Current screenshots at 390/768/1440/1920 were not captured in this run; Desktop Commander `DESKTOP-1VQGLIP` is offline (last seen 74 hours ago).
- Older `bd2357f` test/screenshot/HTTP results remain historical evidence for that ancestor only; do not promote them to current-head proof.

### Neon evidence reconciliation — release blocker

PR description calls the Neon journey at `5523d1f` an inherited “PASS”, while issue #13 and the latest handover text require the genuine credentials-backed Neon create → moderation/rights review → publish → search/canonical/sitemap → unpublish audit. These statements must not be conflated. The inherited PASS is not accepted as this release gate without evidence identifying the actual database target and demonstrating the full journey on a controlled, authorized test record. Synthetic QA rights/age/consent values are not legal clearance. No Neon credential/database connector was available in this run, and no records were created or changed. Treat the real Neon audit as **pending** until exact evidence is attached.

### Release posture

Issue #13 remains open and all checkboxes remain unchanged. PR #9 remains open and unmerged. Staging remains noindex. No production domain/environment changes, paid services, explicit media uploads, or production merge were performed.


---

## Current exact-head audit — 2026-12-05 08:34 PKT

**PR #9 head:** `f74b60d83ff2b55b19ad34dc0098b7193dd20a1a` (open, unmerged)  
**Vercel deployment:** `dpl_Dtxe2g9qhZK1ny7jstVJ6vhcLupZ` — **READY** for this exact SHA  
**Preview:** https://callum-project-atug3vyns-personalstock12-gmailcoms-projects.vercel.app

### Exact-head source audit: video sitemap

Re-fetched and inspected `src/app/video-sitemap.xml/route.ts`, `src/lib/videos.ts`, `src/lib/sitemap-surfaces.test.ts`, and `prisma/schema.prisma` from the PR branch.

- The successful empty video sitemap is correct while only synthetic demo titles are published.
- **Unresolved implementation defect for future indexable content:** the indexable-video query selects `streamUrl`, but the XML renderer does not emit Google's required `video:content_loc` or `video:player_loc`. The existing positive fixture contains a direct-looking MP4 URL but asserts only the page URL/title; it does not assert a video locator. Thus the test can pass while a populated video sitemap remains incomplete.
- A generic `streamUrl` must not be presumed to be a direct video file. Before a row is emitted, the app needs provider-aware validation and exactly one appropriate locator: verified direct-file `content_loc` or supported embed `player_loc`. Unknown/unsupported URLs should cause the row to be omitted, not a fabricated locator.
- XML URL values must be escaped, and thumbnail URLs must be absolute. Add focused tests for valid direct file, supported player, unknown host/provider, unsupported format, malformed/credential-bearing/non-HTTPS URL, missing locator, and XML escaping.

A specific implementation/test request was posted to PR #9 comment [#7431176929](https://github.com/Abuzar0021/callum-project/pull/9#issuecomment-7431176929). This is a request to Cursor, not a claim that the fix has landed.

### Current live verification limitations

- Vercel API reports deployment READY for exact SHA above; READY is not functional acceptance.
- Direct retrieval attempts for `/robots.txt`, `/sitemap.xml`, and `/video-sitemap.xml` from this run were inaccessible; no fresh HTTP status/header/body result is claimed.
- Desktop Commander `DESKTOP-1VQGLIP` is **Offline** (last seen approximately 75 hours before this audit); no new 390/768/1440/1920 screenshots were captured.
- Current PR reviews are historical COMMENTED reviews from Nov 30; no approval or new passing review was found in the latest review list.

### Neon and release-gate reconciliation

PR description labels the journey at `5523d1f` inherited PASS, but the formal owner-authored issue #13 still requires proof of a real credentials-backed Neon create → genuine moderation/rights review → publish → search/canonical/sitemap → unpublish sequence. The current source schema has rights/moderation fields, but those fields and synthetic QA assertions are not proof of actual consent or legal clearance. No Neon credentials-backed connector/operation was available in this run; no DB records were created or changed. Treat this audit as **pending** until reproducible evidence identifies the real Neon target and controlled authorized test record.

PR #9 body also states the owner merged PR #14 at `44aa3b6`; confirm the base branch ancestry before duplicating its work. Do not re-merge #14 or change the production base/domain.

**Release posture:** issue #13 remains open and all checkboxes remain unchanged; PR #9 remains open/unmerged; staging remains noindex. No production changes, domain changes, paid services, or explicit media uploads were made.


---

## Current automation audit — 2026-12-05 09:42 PKT

**PR #9 head:** `f343bbcb3a7abc0308a83b94ab0cd564fd5d71a1` (documentation-only audit commit)  
**Latest Vercel deployment:** `dpl_D7MprbCtLuxVmckx3nvRMWy1L6bV` — READY  
**Exact preview:** https://callum-project-jai5t4g7m-personalstock12-gmailcoms-projects.vercel.app

### Current source re-check

Re-fetched `src/app/video-sitemap.xml/route.ts`, `src/lib/videos.ts`, `src/lib/sitemap-surfaces.test.ts`, and `prisma/schema.prisma` at the current PR branch. The latest PR head since the prior application revision is documentation-only; the video-sitemap implementation remains unchanged. The route still renders video title/description/thumbnail/duration/publication date but no `video:content_loc` or `video:player_loc`. The positive test fixture includes a stream URL but asserts no locator tag. Schema has only a generic `Video.streamUrl` field and no typed provider/media-kind field, so a generic stream URL cannot safely be classified as a direct file or embed.

**Required application change remains outstanding:** add an explicit trusted-host + direct-file format policy (or a typed, verified provider/media-kind model) before emitting a locator; emit only `video:content_loc` for a validated direct file or `video:player_loc` for a specifically supported player. Omit rows with no valid locator. Normalize/validate thumbnail URLs and XML-escape every URL/text value, including page `loc`. Add tests that assert exactly one valid locator, rejection of unknown hosts/schemes/credentials/formats, and escaping. Preserve the currently correct successful empty video sitemap while only demos are published.

### Deployment and access evidence

Vercel API reports the current documentation commit deployment READY. This does not imply the unchanged application route has been corrected. Direct retrieval of the exact preview's `/robots.txt` and `/video-sitemap.xml` failed in this run; no live HTTP status/header/body assertion is claimed. Desktop Commander `DESKTOP-1VQGLIP` remains Offline (last seen 76 hours ago); no new responsive screenshots were captured. Existing screenshots and test counts for ancestor `bd2357f` remain historical, not current-head proof.

### Release gate and review

Issue #13 remains open with all checkboxes unchecked. PR #9 remains open/unmerged. The latest review submissions are historical COMMENTED reviews from 2026-11-30; no approval was found. PR body still describes a Neon journey at `5523d1f` as inherited PASS, but issue #13 and prior handover evidence require the actual credentials-backed Neon create → genuine moderation/rights review → publish → search/canonical/sitemap → unpublish audit. No Neon database connector/credentials were available in this run, so no database writes or legal-clearance claims were made.

**Protection:** staging remains noindex; no production merge, domain/environment changes, explicit media uploads, or paid services were performed. External blockers remain licensed media/performer consent, lawful age verification, adult-compatible hosting approval, brand/domain clearance, and partner permissions.


---

## Superseding exact-head update — 2026-12-05 11:21 PKT

This section supersedes the earlier 09:42 audit above. Cursor subsequently landed the requested **application-code** video sitemap fix; the older statement that the renderer has no locator support is stale.

- **PR #9 head:** `e3e82d2f915401ce6557e1a0cc1c7922864a8da8` (documentation stamp; open, unmerged).
- **Application implementation:** `5bde2046b3bf0c205268c55b904a2b636d11fcae`.
- **Exact application deployment:** `dpl_62crcP4cZvkGoiLKbXS4aKwmUjqL`, READY at https://callum-project-8x58fnivt-personalstock12-gmailcoms-projects.vercel.app.
- **Latest PR-head deployment:** `dpl_8cjX2PWSjmt1w9ojqGZLiwYwzdpb`, READY at https://callum-project-kp87x4h9g-personalstock12-gmailcoms-projects.vercel.app (same PR branch, docs-only commit after the verified app SHA).

### Video sitemap implementation now present

Re-fetched and inspected `src/app/video-sitemap.xml/route.ts`, `src/lib/video-sitemap-media.ts`, `src/lib/video-sitemap-media.test.ts`, and `src/lib/videos.ts` at the current PR branch.

- `VIDEO_SITEMAP_CONTENT_HOSTS` is an explicit comma-separated hostname allowlist; absent/empty fails closed.
- Direct `content_loc` requires HTTPS, exact allowlisted hostname, no credentials/non-default port, and `.mp4` or `.webm` pathname.
- `player_loc` is generated only when the existing embed parser proves YouTube or Vimeo; generic MP4 URLs are not converted into player URLs.
- Thumbnail URLs must be HTTPS absolute or safe same-origin relative paths resolved against canonical origin.
- Page URL, thumbnail, locator, title and description are XML-escaped.
- Rows with neither valid locator are omitted; a successful empty video sitemap remains correct for the current demo-only catalog.

### Cursor-reported exact application acceptance (evidence path supplied by agent)

Cursor reports on application SHA `5bde204`:
- Focused locator + sitemap Vitest: **25/25**.
- Full Vitest: **91/91**.
- TypeScript, touched-file ESLint and production build: **PASS**.
- Playwright against READY preview: **17/17**.
- HTTP smoke evidence file: `http-5bde204.json` in `/cursor/stores/self/media/mvp-finish/acceptance/`; reported `/`, `/robots.txt`, `/sitemap.xml`, and `/video-sitemap.xml` as noindex, robots Disallow `/`, sitemap URLs on preview host, and a successful empty video urlset.

These test and HTTP results are **Cursor-reported evidence**; this run independently inspected the source and Vercel deployment metadata, but could not retrieve the preview endpoints through the available browser/web retrieval paths. Desktop Commander `DESKTOP-1VQGLIP` is offline, so no new responsive screenshots were captured. Do not describe this run as an independent visual acceptance.

### Remaining release gates

- Neon create → genuine rights/moderation review → publish → search/canonical/sitemap → unpublish remains pending as a release-gate re-run. The earlier PR14 journey is inherited evidence only; no database record was created or changed in this run.
- Current 390/768/1440/1920 screenshot set and independent browser journey remain outstanding.
- Actual licensed non-demo media is required before the video sitemap can contain real indexable video entries; the empty sitemap is expected for the demo-only catalog.
- Adult-compatible hosting/Vercel AUP determination, legally sufficient age verification, performer rights/consent, brand/domain clearance, and partner/Search Console/Semrush credentials require external approval or access.

Issue #13 remains open and unchecked; PR #9 remains open and unmerged. Staging remains noindex. No production merge, domain/environment changes, paid services, explicit uploads, or database writes were made.


### Environment configuration audit — 2026-12-05 11:22 PKT

Vercel project environment-variable **metadata only** was inspected with decryption disabled. The Neon integration provisions `DATABASE_URL`, `POSTGRES_PRISMA_URL`, `POSTGRES_URL`, `POSTGRES_URL_NON_POOLING`, and `NEON_PROJECT_ID` for Preview and Production. Admin bootstrap keys are present as secret/encrypted entries. No secret values were requested or exposed.

The `VIDEO_SITEMAP_CONTENT_HOSTS` key is **not present** in the listed project variables. This is safe/fail-closed today: the demo-only video sitemap remains empty. Before adding real indexable videos, configure only a media hostname that has been approved for the project and verified to serve licensed media over HTTPS; do not add an arbitrary CDN host merely to make the sitemap non-empty.

Neon environment provisioning confirms integration configuration exists; it does **not** by itself prove the release-gate create/review/publish/search/unpublish workflow. No database reads/writes were executed directly in this audit.

---

## Superseding release-gate update — 2026-12-05 12:10 PKT

This update supersedes prior Neon-pending notes where they imply no Neon-backed QA was performed. Cursor completed a **Preview Neon integration audit** and stopped before rights clearance/publishing.

### Current branch and preview

- PR #9 remains open and unmerged; release issue #13 remains open and unchecked.
- Latest PR-head documentation commit: `19e91ce62fc48d5273c9d6bdbd54d1a9941c9e5b`.
- Latest Vercel Preview deployment for that head: `dpl_GRoeY7FDpheBFSHhUErbnJHUR1Tf` — **READY**.
- Preview URL: https://callum-project-hk1b7uwzw-personalstock12-gmailcoms-projects.vercel.app
- Video-sitemap application implementation remains `5bde2046b3bf0c205268c55b904a2b636d11fcae`, deployed READY as `dpl_62crcP4cZvkGoiLKbXS4aKwmUjqL`. The latest head adds documentation after that application SHA.

### Video sitemap implementation and tests

The application now uses `VIDEO_SITEMAP_CONTENT_HOSTS` as an exact HTTPS hostname allowlist for direct MP4/WebM `content_loc`; only parsed YouTube/Vimeo embeds may produce `player_loc`. Unsafe/unsupported/missing locators are omitted. Thumbnails are normalized and XML values escaped. The demo-only catalog correctly yields a successful empty video sitemap. Cursor reports 25/25 focused locator tests, 91/91 Vitest, TypeScript/ESLint/build PASS, Playwright 17/17 and an HTTP noindex smoke on application SHA `5bde204`. These are Cursor-reported results, not independent execution by this audit.

### Preview Neon audit — STOPPED BEFORE PUBLISH

Cursor reports the following against the Preview Neon integration, with secret values not retrieved or logged:

- Database connection succeeded; seed state: **8 demo-published / 0 indexable non-demo**.
- Admin repeat-seed preserved existing password hash and role (no reset).
- Unauthenticated admin API request returned **401**.
- Keyword CSV validation/import returned **400 / 200**, with database persistence verified.
- A uniquely tagged unpublished QA draft was created, edited, and then the exact record was cleaned up.
- Robots remained `Disallow: /` on staging.
- Evidence file reported by Cursor: `/cursor/stores/self/media/mvp-finish/acceptance/neon-release-gate-audit-06ee726.json`.
- Cursor notes: `/cursor/stores/self/internal/neon-release-gate-stopped-06ee726.md`.

**The workflow deliberately stopped before rights review and publish.** The only seeded media is under `/media/demo`; it is not owner-cleared production/test media and cannot substantiate performer rights, consent or age verification. The separate `neon-publish-journey.mjs` script contains synthetic QA claim values and must not be treated as legal evidence or run as a real clearance test.

### Exact owner-supplied artifact needed to complete publishing acceptance

Provide all of the following through an authorized private project channel before a further Preview publish test:

1. An HTTPS, non-explicit test video asset and thumbnail whose owner has explicitly authorized use for this Callum Preview acceptance.
2. A rights/license provenance packet identifying the actual rights holder and permitted use.
3. Performer/model release and consent documentation, with age verification evidence handled securely by the owner; do not put sensitive documents or personal data in GitHub comments or test logs.
4. Explicit owner authorization to create, publish, search/index-test, unpublish and then delete one uniquely tagged Preview QA record.

Until those materials exist, do not fabricate rights/consent/age fields, do not publish the demo seed, do not configure an arbitrary media CDN allowlist, and do not tick the publishing gate.

### Independent verification limitations in this run

- Vercel API confirms the latest PR-head deployment is READY; this is deployment status, not functional acceptance.
- Attempts to retrieve the latest preview's `/robots.txt`, `/sitemap.xml`, and `/video-sitemap.xml` through the available browser retrieval service were inaccessible. No independent live HTTP status/header/body assertion is claimed here.
- Desktop Commander `DESKTOP-1VQGLIP` is Offline (last seen about 79 hours ago); no fresh 390/768/1440/1920 screenshots were captured.
- No production deployment, production environment/domain change, paid service, explicit media upload, or issue checkbox update was performed.

### Remaining external business/legal approvals

Licensed media and performer consent; legally adequate age verification and jurisdiction-specific review; written adult-compatible hosting approval (including Vercel AUP determination or alternative host); brand/trademark/domain clearance; any partner advertising/placement permissions; and Search Console/Semrush credentials where applicable.

**Release posture:** Preview remains noindex; PR #9 remains unmerged; issue #13 remains open and unchecked. The technical Neon connectivity/admin/CSV/draft-cleanup subchecks are now evidenced by Cursor's Preview audit, but the rights-reviewed publish→search/canonical/sitemap→unpublish gate remains STOPPED BEFORE PUBLISH.


---

## Superseding automation reconciliation — 2026-12-05 14:38 PKT

This section supersedes the earlier 12:10/current-head claims above where the PR head or browser audit status differs.

### Exact current PR and deployment map

- PR #9 is **OPEN, unmerged**; current head is `3733f2492e49d1405bee6ca19dcefee646651241` (commit message: docs: bind browser-audit handover to READY tip deploy).
- Latest Vercel deployment for that exact head: `dpl_CdgRvURsLN25RVCcdigmYXo7TyeD`, **READY**; preview https://callum-project-87cx0a3nc-personalstock12-gmailcoms-projects.vercel.app.
- Current docs tip deployment `ad200e5` is also READY at https://callum-project-jz68cp5b7-personalstock12-gmailcoms-projects.vercel.app, but is an ancestor of the current head.
- Browser-audit target remains exact app/doc commit `9f9208cfa8b8563794472b43c1d90b4b69c1701a`, deployment `dpl_FfPXnKN8smgjc2xVj4g8BDRC4a9T`, READY at https://callum-project-r1c8fszt0-personalstock12-gmailcoms-projects.vercel.app.

### Fresh browser evidence reported by Cursor

Cursor posted a fresh audit result on PR #9 (comment `7434725073`) after the prior handover instruction. It reports:

- 28 new full-page PNG captures across 390 / 768 / 1440 / 1920 px, covering home, search, categories, category/editorial, video detail, Watch 4 and admin/login; age dialog dismissed before each capture.
- 0 console errors, 0 broken images, 0 horizontal overflow.
- Demo clip duration consistency: media 4 seconds, UI `0:04`, JSON-LD `PT0M4S`.
- Watch 4 Space/Enter Loop keyboard toggle passed.
- Playwright smoke: 17/17 against the READY `9f9208c` audit preview.
- Evidence directory: `/cursor/stores/self/media/mvp-finish/acceptance/browser-ui-audit/`; raw output `raw-output-9f9208c.txt`; summary `browser-ui-audit-latest.json`.

These are **Cursor-reported results and stored project evidence**, not independently re-executed by this automation. The screenshot files are not attached to this handover; preserve their exact evidence-store paths and do not imply they were captured on the current `3733f24` docs-only head.

### Formal gate and review state

- Issue #13 was fetched again: **OPEN**, all owner acceptance checkboxes remain unchecked.
- PR #9 was fetched again: **OPEN**, not merged, mergeable; current head as above.
- Latest review submissions remain COMMENTED, not APPROVED. Existing inline threads are resolved; the lockfile thread is outdated/resolved.
- The PR body and latest Cursor comment both retain the Neon audit as **STOPPED_BEFORE_PUBLISH**. Cursor reports Preview DB connectivity, seed inspection (8 demo-published / 0 indexable non-demo), safe repeat bootstrap, unauthenticated admin 401, keyword CSV validation/import persistence, and reversible unpublished draft create/edit/cleanup. The rights-reviewed publish → search/canonical/sitemap → unpublish flow was deliberately not run because no owner-cleared non-explicit asset and corresponding rights/consent/age evidence plus explicit QA authorization exists. Do not use synthetic QA claim values as legal evidence.
- No issue #13 checkboxes were changed.

### Independent verification limitations and protection

- Vercel deployment metadata confirms READY for the current exact PR head. READY is not functional acceptance.
- Direct retrieval of the current preview URL through the available browser retrieval service failed with an inaccessible-deployment error; no new independent live HTTP status/header/body assertions are claimed.
- Remote Desktop Commander reports `DESKTOP-1VQGLIP` **Offline**, last seen 81 hours ago. No local desktop/browser session was available for independent screenshot inspection.
- Staging remains noindex. No production merge, production domain/environment change, paid service, explicit media upload, or Neon publish operation was performed.

### Remaining external approvals

Owner-cleared non-explicit test media and rights provenance; performer/model consent and age evidence handled securely; explicit authorization for one reversible Preview publish/unpublish QA record; legally sufficient age verification/jurisdictional review; written adult-compatible hosting/Vercel AUP determination or alternative host; final brand/trademark/domain clearance; and any partner placement/creative permissions. Search Console/Semrush credentials remain gated where applicable.
