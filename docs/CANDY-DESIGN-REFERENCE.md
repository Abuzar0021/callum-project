# Candy.ai visual research — reference, not clone

Updated on 2026-11-30 after the owner requested **Candy.ai-inspired layout and color theme** for Callum's MVP.

## Source references and confidence

- Official site: https://candy.ai (navigation and discovery system verified from the current publicly reachable page).
- Candy.ai product-design case study visual, archived screenshots: https://www.dmitriev.agency/candy-case (visual reference only; the case-study page itself may not be reachable).
- 2026 browser/review reference describing layout: https://theninjarank.com/review/candy-ai/
- 2026 mobile review describing top and bottom navigation patterns: https://aicompanionkit.com/candy-ai-review-2026-is-it-worth-it-features-pricing-pros-and-cons/

Screenshots vary by period, region and login status. **Palette values below are our approximate, deliberately reinterpreted design tokens, not claimed exact official Candy.ai hex values.** We have no evidence of Candy.ai's private source code, component library or frontend tech stack.

## Concrete visible design patterns from Candy.ai

1. **Near-black canvas** with small shifts in charcoal for surface hierarchy.
2. **Strong pink brand/actions** used in the wordmark suffix, active tabs, chips, CTA, and selected control, not everywhere.
3. **Top navigation** with compact account CTAs and key categories.
4. **Narrow desktop vertical sidebar** with compact icon + label navigation, small grouped sections and active state.
5. **Image-led discovery**: dense high-fidelity portrait media cards, overlaid title/meta, little marketing fluff. For Callum's video discovery adapt these to **16:9 video thumbnails** with careful crop and high-quality poster handling instead of copying character cards.
6. **Fast filter chips, search, and category switches** immediately above the discovery results.
7. **Focused promos** with a clear image, one specific action, and concise copy rather than abstract art.
8. **Mobile-first app behavior**: compact header, high-priority filters/search, accessible bottom navigation where useful. No cramped sidebar on phones.

## Callum adaptation — differences from Candy.ai

- This is **a licensed video discovery product**, not an AI companion chatbot. Do not copy Candy.ai's labels, imagery, logo, character profiles, interface text or branding.
- Public navigation: **Explore / Trending / Categories / Watch 4 / Search** plus optional collections only if a functioning collection feature exists.
- Hero/featured shelf: spotlight approved content or four-video experience, avoid full viewport marketing hero.
- Video cards use correct **16:9** aspect ratios, duration badges, title and categories with clear interaction focus.
- Four-video player: signature dark viewing room with precise 2×2 16:9 slots, slot-level controls, collapse/focus behavior, no gradients, no auto-unmuted audio.
- Admin dashboard stays dense, utilitarian and distinct from Candy.ai's public browsing components.
- Advertising must be visibly disclosed and distinguishable from organic video cards.

## Visual tokens — custom, flat-only

```css
:root {
  --bg: #101012;
  --surface: #19191c;
  --surface-raised: #242428;
  --text: #f6f4f5;
  --text-muted: #b5b2b7;
  --border: #35343a;
  --border-subtle: #2c2b30;
  --accent: #f25582;
  --accent-press: #e34271;
  --accent-soft: #342029; /* use sparingly for selected states, not gradients */
  --danger: #d15d66;
  --focus: #fff1f6;
}
```

Pink is a *deliberate inspiration* — not exact CSS copied from Candy.ai. Ensure tested WCAG contrast and accessible focus states. Avoid off-brand brass/gold, purple glowing borders and floating gradients.

### Implementation details

- Desktop (>= 1024): slim persistent left navigation rail (icons+labels), utility top bar (search, nav, session controls), scrollable main section.
- Mid-size 768–1023: collapsed icon rail or horizontal navigation based on usable width.
- Mobile <= 767: fixed or sticky compact top bar; bottom navigation only if it genuinely improves reachability. Must not obscure cookie/age-verification UI or video controls.
- Cards: thumbnail-first, meaningful crop, title below media (or a subtle legible solid overlay), duration and metadata; hover reveals actions without hiding title; no fabricated social counts.
- Chips: small radii (6–10px), dark flat fills and pink active indicator; keyboard and touch targets >= 44px.
- Ads: optional Candy.ai approved ad format separate from content; permission and attribution required.
- Motion: 120–220ms unobtrusive transitions for actual feedback; never endless glow, parallax or floating cards.
- No gradients of any kind. Do not use Candy.ai's gradient elements, even if present in some reference captures; user explicitly prohibited gradients.

## Screenshot/review criteria for Cursor

- A visitor sees editorial media and clear Explore/Search in first viewport.
- App-like desktop navigation has the confidence of Candy.ai yet its own geometry, copy, iconography and original VELAFOUR provisional branding.
- Pink is consistent in active tabs, CTAs and selected control; not overused as background.
- 1440, 768, 390 screenshots show no clipping, overflow, fake content or shrunken desktop rail.
- Four-view is coherent on desktop, and on mobile turns into a usable focus/selector mode rather than four unwatchably tiny players.
- Keep app accessible without relying solely on pink to convey selected state.
- If an exact technical implementation detail of Candy.ai is not publicly verifiable, report it as unknown and implement independently with the existing Next.js/React stack.
