# Callum deployment

## Stack

Next.js 15 App Router, Prisma 6, PostgreSQL 16, Docker Compose.

## Environment variables

Copy `.env.example` to `.env` and set:

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string |
| `AUTH_SECRET` | yes | Long random string (16+ chars) for admin JWT cookies |
| `SITE_URL` | yes | Public origin, e.g. `https://callum.example` (also drives secure cookies when https) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | yes for first seed | Explicit admin bootstrap only (no defaults). Re-seed never overwrites an existing user's `passwordHash` or `role`. |
| `SEMRUSH_API_KEY` | no | Live Semrush enrichment; without it, keyword metrics stay labeled demo |
| `IMAGE_OPTIMIZATION` | no | Set to `0` to force Next image unoptimized mode |
| `TRUST_PROXY` | no | Set to `1` only when ingress overwrites `X-Forwarded-For` / `X-Real-IP`. Leave unset for direct port exposure. |

Never commit real secrets. Compose requires explicit `ADMIN_EMAIL` / `ADMIN_PASSWORD` (no hardcoded fallbacks).

## Docker Compose

```bash
cp .env.example .env
# set AUTH_SECRET and strong ADMIN_PASSWORD
docker compose up --build
```

Services:

- `db`: Postgres 16 with healthcheck
- `app`: builds Next, runs `prisma migrate deploy` (falls back to `db push`), then `npm start`

Local without full Compose (host Postgres):

```bash
npm install
npx prisma generate
npm run db:setup
npm run build
npm start
```

## SEO / Google Search Console

1. Deploy with a stable `SITE_URL`.
2. Confirm `/robots.txt`, `/sitemap.xml`, and `/video-sitemap.xml` respond.
3. In Google Search Console, add the property and submit the sitemap URL (`${SITE_URL}/sitemap.xml`).
4. Do not claim guaranteed indexing, Indexing API misuse, or instant ranking. Sitemap submission only informs crawlers that URLs exist.

## Production checklist

- [ ] Strong `AUTH_SECRET` and admin password
- [ ] HTTPS `SITE_URL` (enables secure admin cookies)
- [ ] Postgres backups
- [ ] Review rate limits (in-memory; use a shared store if you run multiple app replicas)
- [ ] Set `TRUST_PROXY=1` only behind a proxy that overwrites client IP headers
- [ ] Replace demo ads/connectors when credentials and partner assets exist
- [ ] Jurisdiction age-verification plan (soft gate is not enough where law requires AV)
