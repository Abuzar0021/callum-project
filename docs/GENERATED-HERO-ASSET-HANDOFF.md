# VELAFOUR — Original cinematic hero assets (preview only)

**Created for this MVP from newly generated original art.** Use in place of the old text-baked staging poster for the homepage hero. Provisional name, no client approval or domain clearance assumed.

## Delivered files
- `public/brand/velafour-hero-desktop.webp`: optimized widescreen cinematic hero (1600px wide).
- `public/brand/velafour-hero-mobile.webp`: optimized art-only mobile crop (768×960).

Both are **non-explicit**, have **NO embedded text**, contain a matte-black negative-space side and physical gallery-like four-screen imagery with one controlled pink panel. They are intended for **preview/staging** until the owner approves the design. Do not imply any still frame is an actual playable video or content item.

## Exact Cursor integration instructions

1. In `src/app/page.tsx`, replace the `HomeHeroFallback` and regular `HomeContent` background use of `provisionalBrand.demoPosterSrc` with the new desktop asset. Do NOT remove `velafour-demo-poster.svg` from every use: it can remain a clearly labeled placeholder in non-hero previews.
2. Prefer a semantic `<picture>` with mobile source `/brand/velafour-hero-mobile.webp` and desktop source `/brand/velafour-hero-desktop.webp`, or responsive CSS `background-image` switching using a defined asset constant. Keep real headline and CTA in React HTML, NEVER baked into media.
3. Desktop: headline left (roughly 43%-52% of frame), gallery imagery right. Allow readable 16:9 view with `object-fit: cover`, but check images and key screen panels are not awkwardly cropped. If the desktop art behind the text is dark enough, do not add fake glow or gradients.
4. Mobile: **stack copy above the artwork**. Use mobile crop in a proper aspect ratio and maintain touch-friendly CTAs. Do not put giant headings over the 2×2 screen grid.
5. Fix any viewport overflow caused by `.home-hero-bleed { width: 100vw; margin-left: calc(50% - 50vw); }` by using a reliable full-bleed container strategy; validate at 390, 768, 1440, 1920 widths and when vertical scrollbar is present.
6. Page should remain non-explicit and not misrepresent illustration as real video. Real licensed media/video thumbnails replace demo cards only after rights and approvals.
7. Verify visual output after the age-access overlay is dismissed. Take screenshot evidence of all breakpoints and ensure no duplicated typography or horizontal overflow.
8. Keep provisional VELAFOUR name and PR on **preview**. Do not merge to production without approval.

## Art direction

- Dark gallery architecture + matte-black negative space + four individually curated geometric screens.
- Candy.ai-inspired contrast and rose-pink accent, with independent imagery and no copied branding.
- No gradients, glassmorphism, neon glows or AI cliché.
- Use as background artwork only; avoid fake catalog cards or fabricated metrics.

