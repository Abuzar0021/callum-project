# Callum Milestone 1 - Tasks

## Design system

- [x] Design tokens (solid neutrals + restrained accent)
- [x] Typography scale (Geist)
- [x] Nav, search, video cards, categories, forms
- [x] Empty / loading / error states
- [x] Premium noise/pulse skeletons (no shimmer spam, no full-page loader)
- [x] Purposeful hover / focus / press motion
- [x] Reduced-motion support
- [x] No custom cursor
- [x] No em dashes in product copy

## Data + infra

- [x] Prisma schema (videos, categories, keywords, sources, ads, users, queue, SEO, rights/moderation)
- [x] Docker Compose Postgres + app Dockerfile
- [x] `.env.example` (no hardcoded production secrets)
- [x] Seed with labeled demo/synthetic content
- [x] Basic publish path (admin queue -> published)

## Public surface

- [x] Homepage
- [x] Category browse
- [x] Trending
- [x] Search + filters
- [x] Video detail + related
- [x] Privacy / terms / content policy / report stubs

## SEO

- [x] SSR-friendly pages with unique titles/descriptions
- [x] Canonicals
- [x] robots.txt
- [x] XML sitemap
- [x] Video sitemap
- [x] JSON-LD (VideoObject + BreadcrumbList)
- [x] Breadcrumbs + internal linking

## Admin

- [x] Secure cookie/JWT auth scaffold
- [x] Admin overview shell (dense counts, not KPI theater)
- [x] Publish queue UI

## Quality bar

- [x] Run app locally and visually review homepage / category / video detail (desktop + mobile)
- [x] Screenshots under Project store `media/milestone-1/`
- [x] Open PR with run instructions
- [x] Vitest smoke test for SEO helpers
- [x] Design direction update: motion polish, premium skeletons, no em dashes, no full-page loader, no custom cursor
- [x] Post-review polish: muted text contrast, card hierarchy, ad/caption readability, search skeleton flash

## Out of scope (later)

- [ ] Four-video grid polish depth
- [ ] Semrush dashboard
- [ ] Publishing automation connectors
- [ ] Candy.ai interactive ads beyond placeholder slots
