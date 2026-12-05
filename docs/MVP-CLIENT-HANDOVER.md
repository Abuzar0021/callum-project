# Callum MVP — client handover (authoritative)

**Date:** 2026-12-04  
**Issue:** [#13](https://github.com/Abuzar0021/callum-project/issues/13) release gate — **keep open**; agent cannot mark checkboxes (`issues:write` 403)  
**PR:** [#9](https://github.com/Abuzar0021/callum-project/pull/9) only — **do not merge** to main without owner approval  
**Branch:** `cursor/velafour-design-implementation-8094`

## Commit / deployment map (avoid ambiguous “tip”)

| Role | SHA | Deployment | Preview URL |
| --- | --- | --- | --- |
| **Current PR head (doc + e2e focus assertion stamp)** | `7c363d69524f4b451dbd9e6a875009224b0f304d` | (follows `bd2357f` READY) | — |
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

## VERIFIED on application commit `bd2357f` / `dpl_Bj7f4Pz…` (2026-12-04)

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
