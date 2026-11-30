export const siteConfig = {
  name: "Callum",
  tagline: "Premium adult video discovery",
  description:
    "Callum is a premium adult video discovery product. Milestone 1 demo catalog with labeled synthetic content.",
  url: process.env.SITE_URL ?? "http://localhost:3000",
};

export function absoluteUrl(path: string) {
  const base = siteConfig.url.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}

export function formatDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
