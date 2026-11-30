# Callum MVP — premium creative direction and implementation brief

**Status:** Owner-supplied design direction, ready for Cursor implementation. **Brand name and logo are PROVISIONAL**, pending Callum approval, domain availability and trademark checks.

## Scope of this document

This is a custom-coded, production-quality editorial entertainment platform. It must feel genuinely designed, not assembled from prompts, components, and generic "AI-site" recipes. Preserve all functional requirements from the MVP brief; improve presentation without disrupting existing routes or SEO.

## Reference projects from the owner's Vercel account

Use these **three owner-created projects as quality benchmarks**, without copying their code, assets, content, or visual identity into this platform:

1. **RIVR** — https://rivr-fluid-streams.vercel.app
   Vercel project: `rivr-fluid-streams`
2. **Heritage Grove** — https://heritage-grove-nine.vercel.app
   Vercel project: `heritage-grove`
3. **MNV Associates** — https://mnv-associates-concept.vercel.app
   Vercel project: `mnv-associates-concept`

Review their actual layouts visually in a browser and assess how they handle typography, rhythm, imagery, motion, responsive behavior and polish. Some links may require authorized Vercel access. **Do not claim to have inspected a reference unless you were able to see its rendered pages.** Do not imitate an unrelated business-site layout on an adult discovery site: transfer the level of custom finish and art direction, not its structure.

### What the user expects from those references
- Distinctive compositions, meticulous details, refined visual pacing.
- Independent custom-coded product identity rather than recognizable template patterns.
- Strong typography, solid colors, disciplined page geometry and authentic media.
- Clean mobile layout with no awkward wrapping, cropping, misplaced cards or broken effects.
- Convincing real-world product quality.

## Recommended provisional identity: VELAFOUR

Spoken "veh-lah-four", 8 characters, ties to the four-view feature without explicitly describing adult content. Treat **VELAFOUR as an internal working name only**; the client's branding, domain, trademark and jurisdictional clearance must occur **before** public deployment, indexing or permanent SEO URLs.

Files supplied:
- `public/brand/velafour-mark.svg` — scalable transparent 4-frame symbol.
- `public/brand/velafour-lockup-dark.svg` — horizontal mark for dark backgrounds.
- `public/brand/velafour-lockup-light.svg` — version for light backgrounds.
- `public/brand/velafour-demo-poster.svg` — non-explicit placeholder used only in staging and clearly labeled.
- `docs/ASSET-INVENTORY.md` — asset ownership and replacement checklist.

Do **not** rename the GitHub repo, Vercel project, production domain, Google Search Console property, metadata, or existing brand strings until the owner and Callum approve. Use these assets on a **design preview branch** only.

## Candy.ai-inspired visual direction (latest owner instruction; takes precedence)

**Study the current https://candy.ai UI as inspiration for visual hierarchy and interaction patterns, not an asset/code source.** Read `docs/CANDY-DESIGN-REFERENCE.md` before coding. Use its dark charcoal + striking pink language, focused desktop rail, fast navigation/search, densely arranged image-led cards, solid pink active states and precise mobile flow. Adapt independently to video discovery and the signature four-video grid; never copy Candy.ai artwork, wordmark, copy, characters, layouts pixel-for-pixel, or internal behavior claims. **No gradients** even where the reference uses one. This supersedes the earlier brass visual accent; retain the owner's RIVR / Heritage Grove / MNV quality benchmarks.

## Visual system

### Palette
- `--background: #101012`; `--surface: #19191C`; `--raised: #242428`
- `--text: #F6F4F5`; `--muted: #B5B2B7`; `--divider: #35343A`
- `--accent: #F25582` (bright rose/pink used intentionally for actions, tabs and selection; approximate independent adaptation, not copied CSS)
- `--danger: #D15D66`; focus outline must pass accessibility contrast
- **Flat fills only. No gradients**, color bloom, glow, neon, or glassmorphism.

### Type and rhythm
- Geist or comparable licensed contemporary typeface. No font piracy or random font packs.
- Content cards: medium-weight titles, compact useful metadata, square corners or 2–4px radius.
- Editorial landing-page title sizes rather than generic oversized hero slogans.
- 8px based scale with tuned optical offsets; desktop content widths ~1200–1440px when appropriate.
- Visually separate navigation, category exploration, featured content, grid experience, and ads; don't surround every element with cards.

### Media
- Video thumbnails are the primary art. Use **real licensed/authorized images** when provided.
- Do not generate fake photorealistic explicit content, pseudo-testimonials or false views.
- Until approved content arrives, use the labeled non-explicit brand poster and realistic *content structure* but never imply demo data is live.
- Maintain true 16:9 thumbnail crops with focal-point controls; no stretched video or half-clipped previews.
- Design accurate posteriors, empty states, loading states, broken-thumbnail fallbacks and skeletons.

### Page composition
- **Homepage:** compact utility navigation + focused search + editorial feature shelf + category index + latest content + introduction to 2×2 watch mode. No marketing fluff or high-gloss promo blobs.
- **Category:** label, accurate item count, sorting/filter row, useful dense grid, pagination and intro for SEO; no giant empty hero.
- **Video detail:** proper video aspect ratio, controls, exact title, useful metadata, related content, rights/report entry and appropriate ad separation.
- **Watch grid:** treat as flagship tool. Balanced 2×2 16:9 arrangement, individual mute/play/loop/replace controls, responsive focus mode, clear audio policy, obvious empty slots; distinguish unsupported third-party embeds.
- **Admin:** functional data tables, filters and robust workflow states. No fake KPI tiles or inflated metrics.

### Interaction and conversion
- Primary conversion: *find → watch → related content → multi-view tool*.
- Secondary conversion: clearly identified, approved Candy.ai advertising click-through without deceptive buttons.
- Track search usage, playback starts, related-card engagement, watch-grid activation and qualified ad clicks only when analytics consent/privacy conditions are satisfied.
- Accessibility: tab order, focus, touch targets, keyboard commands, reduced motion, readable metadata and responsive typography.

## No AI slop: absolute rejects

- No gradient (CSS, images or overlay); no glows, purple neon, glass effects, floating orbs, waves, icon farms, generic startup hero.
- No stock AI imagery, AI product references, prompts, fake metrics, misleading titles, fake reviews or fabricated partners.
- No excessive border radius, card-on-card layouts, chatbot-looking CTA copy, animations on every scroll.
- No untested claims of complete integrations or Google indexing.

## Required quality gate for Cursor

1. Resolve production **DATABASE_URL** or show a true staging-only site that openly states functionality requiring DB is blocked.
2. Run a full repository test/build scan; investigate the previously observed npm audit report of **9 vulnerabilities including 2 critical**, and fix applicable ones.
3. Capture visual screenshots of RIVR, Heritage Grove and MNV Associates *if authorized access is available*. Describe observed quality lessons; never fabricate inspection results.
4. Produce a reference-inspired but **independent** home/category/video/multiview/admin design at widths 390, 768, 1440px.
5. Run real Playwright flows and inspect screenshots. Iterate typography, cropping, spacing, navigation, focus and empty states; no template-looking leftovers.
6. Do not publish actual adult content via Vercel until its acceptable-use policy and target-jurisdiction age/content requirements are confirmed. Use non-explicit staging assets.
7. Keep work in a PR, not direct production, until runtime tests, naming approval and review are complete.

### Acceptance checklist
- Distinctive logo/wordmark SVG renders sharp at 24px and 160px.
- Zero gradients, glows, broken images, clipped videos, 500s, placeholder failures or misleading sample content.
- No new JS dependencies solely for decorative motion.
- Four-grid player works with authorized sample videos (individual controls).
- All major public pages render usable metadata and appropriate noindex for staging/demo only.
- Admin protects its actions and gracefully handles missing integrations.
- Screenshots, test commands/results, and open issues supplied in PR.
