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

## Missing credentials / partner blockers

| Item | Status |
| --- | --- |
| `SEMRUSH_API_KEY` | Optional. Without it, keyword enrichment is labeled demo mode. |
| Candy.ai approved creatives | Missing. Interactive ads remain demo placeholders. |
| Reddit commercial authorization | Missing. Connector cannot ingest live Reddit content. |
| Jurisdiction-grade age verification | Missing. Soft UX gate only; AV laws may require vendor/hardware/ID flows. |
| Formal DMCA / privacy counsel packets | Missing. Policies are operational stubs expanded for honesty, not counsel-approved. |

## Do not claim

- Production-ready legal compliance
- Guaranteed Google indexing or Ranking
- That age/consent metadata equals legal certification
- That demo metrics or demo ads are live partner performance

## Reporting CSAM

Staff review via `/report`. For CSAM, also contact local authorities and NCMEC CyberTipline. Callum bans CSAM completely.
