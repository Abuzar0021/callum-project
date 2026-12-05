/**
 * Labeled DEMO / concept imagery from PR #12.
 * Fictional adults only — not real performers, streams, or popularity metrics.
 */

export const peopleHero = {
  desktop: "/demo-media/editorial-people-hero.webp",
  mobile: "/demo-media/editorial-people-hero-mobile.webp",
} as const;

export type ConceptPortrait = {
  id: string;
  src: string;
  /** Short concept label derived from asset name — not a real creator identity. */
  label: string;
};

export const conceptPortraits: ConceptPortrait[] = [
  {
    id: "midnight-brunette",
    src: "/demo-media/midnight-brunette-portrait.webp",
    label: "Midnight brunette",
  },
  {
    id: "tailored-evening",
    src: "/demo-media/tailored-evening-portrait.webp",
    label: "Tailored evening",
  },
  {
    id: "rose-satin",
    src: "/demo-media/rose-satin-portrait.webp",
    label: "Rose satin",
  },
  {
    id: "velvet-evening",
    src: "/demo-media/velvet-evening-portrait.webp",
    label: "Velvet evening",
  },
  {
    id: "city-night",
    src: "/demo-media/city-night-portrait.webp",
    label: "City night",
  },
  {
    id: "rose-blazer",
    src: "/demo-media/rose-blazer-portrait.webp",
    label: "Rose blazer",
  },
];

/** Map seeded demo video slugs → 16:9 demo-media crops (presentation + seed). */
export const demoVideoThumbBySlug: Record<string, string> = {
  "amber-room-study": "/demo-media/midnight-brunette-video.webp",
  "north-window": "/demo-media/tailored-evening-video.webp",
  "steel-cut-rehearsal": "/demo-media/rose-satin-video.webp",
  "quiet-corridor": "/demo-media/velvet-evening-video.webp",
  "folio-seven": "/demo-media/city-night-video.webp",
  "ledger-take-three": "/demo-media/rose-blazer-video.webp",
  "linen-hour": "/demo-media/rose-satin-video.webp",
  "dockside-draft": "/demo-media/city-night-video.webp",
};

export function resolveDemoThumbnail(slug: string, fallback?: string | null) {
  return demoVideoThumbBySlug[slug] ?? fallback ?? null;
}
