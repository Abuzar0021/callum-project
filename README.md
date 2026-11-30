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

Set `DATABASE_URL`, `AUTH_SECRET`, `SITE_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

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

Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login) using `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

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
- SEO foundation only. No Indexing API misuse claims.

## Milestone 1 status

See `TASKS.md`.
