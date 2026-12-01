# Callum compliance notes (honest)

This document records what the MVP implements and what it does **not** claim. It is not legal advice.

## Implemented controls

- Adults-only product framing; soft 18+ acknowledgment (sessionStorage)
- Content policy, privacy, and terms pages marked as pre-launch / incomplete
- Report form with categorized reasons, optional email, staff queue persistence, rate limits
- Publishing gates: moderation approval + eligibility (rights, age/consent claims, SEO, connector auth)
- No scraping of protected sources; Reddit connector is a stub (`PENDING_COMMERCIAL`)
- Demo catalog, demo ads, and demo connectors are labeled
- Admin auth: httpOnly JWT cookie, middleware gate for `/admin`, SameSite=lax, secure on https/`production`
- Outbound ad URLs restricted to http(s)
- Prohibited-term screening on keyword and import intake

## Indexation / Search Console (honest pipeline)

- **Preview / staging:** `robots.txt` disallows `/`; pages emit `noindex,nofollow`. Demo videos are also `noIndex` even if production branding were used.
- **Production sitemap:** `/sitemap.xml` and `/video-sitemap.xml` include only published + approved + **non-demo** titles (plus static/legal/category routes). Drafts and demo fixtures are excluded.
- **VideoObject:** JSON-LD duration matches stored `durationSeconds` for the playable clip (short-loop demos = 4s).
- **Search Console handoff:** After a production domain is approved, verify property ownership in Google Search Console and submit the production sitemap URL. Use the standard “request indexing” / URL Inspection flow for individual URLs when needed. Callum does **not** integrate or promise Google Indexing API automation.
- **Explicit content guidelines:** https://developers.google.com/search/docs/specialty/explicit/guidelines  
- **Recrawl docs:** https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl

## Hosting / AUP blockers

- Vercel Acceptable Use Policy: https://vercel.com/legal/acceptable-use-policy — risk language around “obscene” material. Do **not** assume fully explicit adult video can be hosted on Vercel.
- Adult-compatible hosting and domain/brand clearance are **external gates** before any production merge of real explicit media.
- Soft age-gate checkbox is **not** legal age verification.

## Missing credentials / partner blockers

| Item | Status |
| --- | --- |
| `SEMRUSH_API_KEY` | Optional. Without it, keyword enrichment is labeled demo mode. |
| Candy.ai approved creatives / signed placement | Missing. Interactive ads remain sponsored demo placeholders. |
| Reddit commercial authorization | Missing. Connector cannot ingest live Reddit content. |
| Jurisdiction-grade age verification | Missing. Soft UX gate only; AV laws may require vendor/hardware/ID flows. |
| Adult-compatible hosting verification | Missing. Required before real explicit media. |
| Formal DMCA / privacy counsel packets | Missing. Policies are operational stubs expanded for honesty, not counsel-approved. |

## Do not claim

- Production-ready legal compliance
- Guaranteed Google indexing, Ranking, or Indexing API submission
- That age/consent metadata equals legal certification
- That demo metrics or demo ads are live partner performance
- That Vercel is cleared for all explicit adult hosting

## Reporting CSAM

Staff review via `/report`. For CSAM, also contact local authorities and NCMEC CyberTipline. Callum bans CSAM completely.
