# Callum

Premium adult video discovery MVP (Milestone 1).

Stack: Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Zod, Docker Compose, Vitest, Playwright.

## Design notes

- Solid color system only. No gradients, glow, glass, neon, or AI chrome.
- Typography-led editorial UI with purposeful micro-interactions.
- Premium noise/pulse skeletons for content placeholders. No full-page loader. No custom cursor.
- Demo catalog content is synthetic and labeled. No invented engagement stats.

## Local setup

### 1. Environment

```bash
cp .env.example .env
```

Set `DATABASE_URL`, `AUTH_SECRET`, `SITE_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (required for first admin create; no hardcoded seed fallbacks; re-seed never overwrites existing passwordHash/role).

### 2. Database

Preferred (Docker Compose):

```bash
docker compose up -d db
```

Or any local Postgres 16 instance matching `DATABASE_URL`.

### 3. Install and seed

```bash
npm install
npx prisma generate
npm run db:setup
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Watch grid: [http://localhost:3000/watch](http://localhost:3000/watch)  
Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login) using `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

External embeds on the watch grid support Callum library titles, YouTube, and Vimeo only. Adult tube iframes are intentionally unsupported.

Keyword intelligence: `/admin/keywords`. Set `SEMRUSH_API_KEY` for live Semrush enrichment. Without it, the dashboard stays in clearly labeled demo mode and does not pretend to call Semrush live.

Publishing automation (Milestone 4): `/admin/sources`, `/admin/imports`, `/admin/moderation`, `/admin/queue`, `/admin/jobs`. CSV and manual connectors are demo-authorized. The Reddit connector is a stub only (`PENDING_COMMERCIAL`) and will not ingest live content until commercial authorization exists. Publish never runs without eligibility checks and moderation approval.

### Full stack via Compose

```bash
docker compose up --build
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js development server |
| `npm run build` / `npm start` | Production build and serve |
| `npm run db:setup` | `prisma db push` + seed |
| `npm run db:seed` | Re-seed demo catalog + admin |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright (install browsers first) |

## Compliance

- Adults only. No CSAM.
- Age/consent, reporting, and takedown workflows are stubbed and documented under Content policy.
- Do not scrape protected sources. Demo data is synthetic.
- Content connectors require authorization. Reddit remains a stub until commercial approval.
- Publishing is gated: eligibility + moderation must pass before go-live. Scheduled publish records a sitemap refresh log entry.
- SEO foundation only. No Indexing API misuse claims.

## Docs

- Deployment: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
- Compliance / missing credentials: [`docs/COMPLIANCE.md`](docs/COMPLIANCE.md)

## Tests

```bash
npm test
npx playwright install chromium
npm run build && PLAYWRIGHT_SKIP_WEBSERVER=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npm run test:e2e
# or let Playwright start `npm start` after a build
```

## Milestone status

See `TASKS.md` for Milestones 1 through 5 and the Definition of Done notes in the Milestone 5 PR.
