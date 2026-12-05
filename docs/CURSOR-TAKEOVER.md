# Cursor action brief — review this PR first

**Repository:** `Abuzar0021/callum-project`  
**Vercel:** existing `callum-project`; DO NOT create a duplicate or change other sites.  
**Branch:** `design/premium-brand-asset-handoff`  
**Working name:** VELAFOUR (provisional, do not ship branding to production before approval).

## Critical outstanding runtime issue

Vercel's latest production deployment has state `READY` but the homepage fails at runtime with `PrismaClientInitializationError` because **`DATABASE_URL` is absent**. Production env currently has `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `TRUST_PROXY` and `SITE_URL`, but no DB string. It built despite that failure; a green Vercel badge is **not** a working deployment.

**Fix properly:** provision a dedicated supported Postgres database with explicit user approval of cost/provider; set secure Vercel env vars; apply safe migrations and idempotent seed/admin setup; redeploy; request every major route and confirm real queries. Do not paste secrets in PR comments or logs. Do not silently reuse another project's database.

There are 9 npm-audit warnings from the latest build log (2 moderate / 5 high / 2 critical). Run a fresh audit to identify dependency chains, upgrade compatible packages, and retest; do not blindly `npm audit fix --force`.

## IMPORTANT: Latest owner design instruction — Candy.ai reference

The owner explicitly asks for **Candy.ai's design feel and color direction**, alongside the custom-coded quality benchmark of RIVR, Heritage Grove and MNV Associates. Read `docs/CANDY-DESIGN-REFERENCE.md`. Prioritize near-black/charcoal surfaces, rose pink interactive accents, a purposeful navigation rail, image-led discovery cards, compact filters, and premium mobile ergonomics. Adapt the layout for a video-discovery platform, not companion chat. Keep independent VELAFOUR prototype identity and custom artwork. **No gradients, glass, neon or generic template UX.** Apply these changes only in a review/preview PR until design and name are approved.

## Design brief and provided assets

Read `docs/CREATIVE-DIRECTION.md` and `docs/ASSET-INVENTORY.md`. Review source brand SVGs under `public/brand/`. **No AI-slop aesthetic.** Use user's Vercel projects RIVR / Heritage Grove / MNV Associates as quality benchmarks, not clone sources.

Implement a custom original public UI: art-directed typography, disciplined content hierarchy, accurate media ratios, slick responsive video discovery, flagship 4-view experience. The modern high-converting experience matters equally as much as code correctness.

## Work order

1. Confirm actual DB failure and available deployment/hosting constraints.
2. Check source, test coverage, current visual layouts and security vulnerabilities.
3. Inspect authorized reference sites and document visual findings.
4. Implement premium responsive pages and provisional branding in a **preview PR**.
5. Test on desktop 1440px, tablet 768px and mobile 390px with screenshots.
6. Fix errors and UX issues; verify each control and route.
7. Add verified report: build/test outputs, screenshots, exact remaining blockers, preview URL.
8. Request name/domain/legal/hosting approval before public SEO indexing, full production content or major URL changes.

## Hard boundaries

- No fake APIs, unrestricted scraping or unsupported adult-video embeds.
- No runtime database failure hidden behind demo data for production.
- No private credentials in code.
- No unapproved paid infrastructure/marketplace purchases.
- Do not claim Google indexing is guaranteed.
- Do not ship explicit content to unapproved hosting.
- Do not overwrite another Vercel project's environment or deploy.
