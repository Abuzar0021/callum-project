# Callum Tasks

## Milestone 1

### Design system

- [x] Design tokens (solid neutrals + restrained accent)
- [x] Typography scale (Geist)
- [x] Nav, search, video cards, categories, forms
- [x] Empty / loading / error states
- [x] Premium noise/pulse skeletons (no shimmer spam, no full-page loader)
- [x] Purposeful hover / focus / press motion
- [x] Reduced-motion support
- [x] No custom cursor
- [x] No em dashes in product copy

### Data + infra

- [x] Prisma schema (videos, categories, keywords, sources, ads, users, queue, SEO, rights/moderation)
- [x] Docker Compose Postgres + app Dockerfile
- [x] `.env.example` (no hardcoded production secrets)
- [x] Seed with labeled demo/synthetic content
- [x] Basic publish path (admin queue -> published)

### Public surface

- [x] Homepage
- [x] Category browse
- [x] Trending
- [x] Search + filters
- [x] Video detail + related
- [x] Privacy / terms / content policy / report stubs

### SEO

- [x] SSR-friendly pages with unique titles/descriptions
- [x] Canonicals
- [x] robots.txt
- [x] XML sitemap
- [x] Video sitemap
- [x] JSON-LD (VideoObject + BreadcrumbList)
- [x] Breadcrumbs + internal linking

### Admin

- [x] Secure cookie/JWT auth scaffold
- [x] Admin overview shell (dense counts, not KPI theater)
- [x] Publish queue UI

### Quality bar

- [x] Run app locally and visually review homepage / category / video detail (desktop + mobile)
- [x] Screenshots under Project store `media/milestone-1/`
- [x] Open PR with run instructions
- [x] Vitest smoke test for SEO helpers

## Milestone 2

### Four-video grid

- [x] `/watch` signature grid experience
- [x] Up to four simultaneous slots
- [x] Independent play, pause, mute, loop
- [x] Replace any slot from library picker
- [x] External embeds: YouTube + Vimeo only; adult tube hosts rejected with clear copy
- [x] Expand / single vs grid modes
- [x] Persist choices in localStorage
- [x] Autoplay policy: muted fallback
- [x] Demo MP4 streams for catalog titles

### Advertising prototype

- [x] Interactive demo ad (labeled) with expandable info + selection + CTA
- [x] Tracking URL fields + click measurement stub API
- [x] Responsive placements (home, video sidebar, watch)
- [x] Admin ads management entry (`/admin/ads`)

### Quality bar

- [x] Visual review screenshots under `media/milestone-2/`
- [x] Open PR (stacked on Milestone 1 when possible)

## Milestone 3

### Keyword intelligence

- [x] Semrush adapter (live with key, labeled demo otherwise)
- [x] Admin keyword dashboard with dense tables
- [x] CSV import / export
- [x] Volume / difficulty / competition filters + country + sorting
- [x] Duplicate detection
- [x] Approval workflow
- [x] Keyword-to-content linking
- [x] Prohibited / unlawful term screening
- [x] Screenshots under `media/milestone-3/`
- [x] Stacked PR above Milestone 2

## Milestone 4

### Publishing automation

- [x] Authorized connectors (manual + CSV; Reddit stub pending commercial auth)
- [x] Metadata extraction, duplicate detection, source/rights tracking
- [x] Category assignment, keyword association, SEO suggestions
- [x] Publish queue with eligibility + moderation gates (no ungated auto-publish)
- [x] Scheduled publishing + sitemap refresh logging on publish
- [x] Admin UX: sources, imports, moderation, job logs
- [x] Screenshots under Project store `media/milestone-4/`
- [x] Stacked PR above Milestone 3 when possible
- [x] Compliance blockers documented honestly (Reddit stub, demo connectors, no scraping)

## Milestone 5

### QA polish and deployment

- [x] Visual pass across public + admin (age gate, legal pages, video detail player, admin chrome split)
- [x] Functional tests: Vitest unit + Playwright smoke (`e2e/smoke.spec.ts`)
- [x] Accessibility: focus-visible on inputs, skip link, dialog focus trap, mobile Escape, image alts
- [x] Security notes + hardening: URL allowlist, rate limits, Origin checks, middleware admin gate, secure cookies
- [x] Performance: cardsOnly queries, React cache on getters, keyword enrich transaction, image optimization gate
- [x] Production build + deployment docs (`docs/DEPLOYMENT.md`)
- [x] Compliance / missing credentials docs (`docs/COMPLIANCE.md`)
- [x] Screenshots under Project store `media/milestone-5/`
- [x] Definition of Done checklist against master brief (honest gaps documented)
- [x] Final stacked PR above Milestone 4

## VELAFOUR design takeover (preview)

- [x] Review PR #8 handoff docs + `public/brand/` (do not merge #8 into production branding)
- [x] New implementation branch with provisional brand assets (preview only)
- [x] Design pass: lockup header, ruled category index, feature shelf, four-view intro, hide-on-scroll nav
- [x] Candy.ai-inspired charcoal + rose (`#F25582`) pass: docs/CANDY-DESIGN-REFERENCE.md, filter chips, mobile bottom nav, denser cards (no gradients/glass)
- [x] Graceful DB-down UX (`readDb` + catalog/error notices) so missing `DATABASE_URL` does not hard-crash public chrome
- [x] npm audit triage: cleared 2 criticals via Vitest 4.1.12; Prisma 7 / Next 16 deferred (see `docs/NPM-AUDIT.md`)
- [x] Local Postgres seed + browser verification of main surfaces
- [ ] Production Neon attach (user Marketplace click) + migrate/seed + live route verify
- [ ] Client approval of VELAFOUR name / trademark / domain before production brand rename
- [x] Screenshots under Project store `media/velafour-takeover/` (+ `candy-pass/`)

## Later

- [ ] Live Reddit connector after commercial authorization
- [ ] Approved Candy.ai creatives (replace demo ads)
- [ ] Jurisdiction-grade age verification vendor
- [ ] Counsel-approved privacy/terms/DMCA packets


