# Keyword opportunity to reviewed content: MVP workflow

This feature branch adds a direct editorial process for the approved opportunities in Keyword intelligence. It does not automatically generate, scrape, or publish adult media.

1. Import permitted keywords by CSV or manual entry in Admin → Keywords.
2. Reject unlawful and duplicate terms. Approve eligible keywords only after review.
3. Click **Create / edit draft** next to an approved keyword. This creates an idempotent, unlisted Video record, links it to the keyword, and opens its content editor.
4. Write original editorial copy and SEO title/description. Supply a categorized, legally authorized video URL and thumbnail/poster in the editor. Local media references or public HTTPS only.
5. Save the record. Save revokes previous moderation and queue eligibility to prevent content changes from bypassing review.
6. In Admin → Moderation, independently verify licensing, consent and age provenance; update source claims, approve and enqueue. The queue already checks SEO and rights gates. Publishing remains a separate action.
7. In Admin → Queue, publish the approved record; confirm it shows in the catalog and that its SEO metadata is correct. Use Unpublish to reverse it.
8. Remember: non-explicit test imagery and seeded clips are DEMO and noindex. Real production indexing requires adult-compatible hosting, legal/age/consent approval, real licensed video, verified domain and Search Console property.

## Safeguards

- No auto approval, false media, consent, or legal rights claims from keywords.
- Idempotent requests open the same draft without wiping editor changes.
- Only authenticated admins can create and edit; calls require same origin.
- No edits to already-published records: unpublish first.
- Changes to drafts reopen moderation, invalidate queued approvals, and require explicit re-review.
- Invalid media addresses, private hosts, script URLs and path traversal rejected.
- Existing missing Semrush credentials and Candy.ai partner permissions remain external blockers.

## Test coverage

Unit: src/lib/keyword-drafts.test.ts, src/lib/admin-video-edit.test.ts.
Browser: e2e/smoke.spec.ts includes unauthenticated endpoint rejection, editor redirect, and four-view controls. A full credentials-based create→moderate→publish→unpublish Neon test is still needed before client signoff; never claim it passed without running it.
