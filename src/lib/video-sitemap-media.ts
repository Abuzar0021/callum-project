import { parseExternalSource } from "@/lib/embeds";

/**
 * Comma-separated exact hostnames allowed for video:content_loc.
 * Example: VIDEO_SITEMAP_CONTENT_HOSTS=cdn.example.com,media.example.net
 * Hostnames only — no schemes, paths, credentials, or secrets.
 * When unset/empty, content_loc is never emitted (fail closed).
 */
export const VIDEO_SITEMAP_CONTENT_HOSTS_ENV = "VIDEO_SITEMAP_CONTENT_HOSTS";

const MEDIA_EXT = /\.(mp4|webm)$/i;

export function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function parseContentHostAllowlist(
  raw: string | undefined = process.env[VIDEO_SITEMAP_CONTENT_HOSTS_ENV],
): Set<string> {
  const hosts = new Set<string>();
  if (!raw?.trim()) return hosts;
  for (const part of raw.split(",")) {
    const host = part.trim().toLowerCase();
    if (!host) continue;
    // Reject anything that looks like a URL, path, or credentialed host.
    if (
      host.includes("://") ||
      host.includes("/") ||
      host.includes("@") ||
      host.includes(" ") ||
      host.startsWith(".") ||
      host.endsWith(".")
    ) {
      continue;
    }
    hosts.add(host);
  }
  return hosts;
}

function isSafeRelativePath(path: string): boolean {
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  if (path.includes("\\") || /[\r\n]/.test(path)) return false;
  const pathname = path.split(/[?#]/, 1)[0];
  const segments = pathname.split("/");
  return !segments.includes("..") && !segments.includes(".");
}

/**
 * Accept content_loc only for HTTPS URLs on an exact allowlisted hostname
 * with a pathname ending in .mp4 or .webm. Fail closed when allowlist is empty.
 */
export function resolveContentLoc(
  streamUrl: string | null | undefined,
  allowlist: Set<string> = parseContentHostAllowlist(),
): string | null {
  if (!streamUrl?.trim() || allowlist.size === 0) return null;
  let url: URL;
  try {
    url = new URL(streamUrl.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  if (url.port) return null;
  const host = url.hostname.toLowerCase();
  if (!allowlist.has(host)) return null;
  if (!MEDIA_EXT.test(url.pathname)) return null;
  return url.href;
}

/**
 * Emit player_loc only when the existing embed parser proves a supported
 * YouTube/Vimeo provider. Never invent a player URL from a generic streamUrl.
 */
export function resolvePlayerLoc(streamUrl: string | null | undefined): string | null {
  if (!streamUrl?.trim()) return null;
  const parsed = parseExternalSource(streamUrl.trim());
  if (parsed.kind === "youtube" || parsed.kind === "vimeo") {
    return parsed.embedUrl;
  }
  return null;
}

/**
 * Thumbnail must be HTTPS absolute or a safe same-origin relative path
 * resolved against the site origin via absoluteUrl.
 */
export function resolveThumbnailLoc(
  thumbnailUrl: string | null | undefined,
  absoluteUrl: (path: string) => string,
): string | null {
  if (!thumbnailUrl?.trim()) return null;
  const value = thumbnailUrl.trim();
  if (isSafeRelativePath(value)) {
    return absoluteUrl(value);
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  return url.href;
}

export type VideoSitemapMediaInput = {
  slug: string;
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  streamUrl?: string | null;
  durationSeconds?: number | null;
  publishedAt?: Date | null;
};

export type VideoSitemapEntry = {
  pageUrl: string;
  thumbnailLoc: string;
  title: string;
  description: string;
  contentLoc: string | null;
  playerLoc: string | null;
  durationSeconds: number | null;
  publishedAt: string | null;
};

/**
 * Build a video sitemap entry. Returns null when neither content_loc nor
 * player_loc can be safely produced (row is filtered from the sitemap).
 */
export function buildVideoSitemapEntry(
  video: VideoSitemapMediaInput,
  absoluteUrl: (path: string) => string,
  allowlist: Set<string> = parseContentHostAllowlist(),
): VideoSitemapEntry | null {
  const contentLoc = resolveContentLoc(video.streamUrl, allowlist);
  const playerLoc = resolvePlayerLoc(video.streamUrl);
  const thumbnailLoc = resolveThumbnailLoc(video.thumbnailUrl, absoluteUrl);
  // Google requires a fetchable video thumbnail for every video-sitemap entry.
  // Fail closed rather than emit a technically incomplete <video:video> block.
  if (!contentLoc && !playerLoc) return null;
  if (!thumbnailLoc) return null;

  return {
    pageUrl: absoluteUrl(`/video/${video.slug}`),
    thumbnailLoc,
    title: video.title,
    description: video.description || video.title,
    contentLoc,
    playerLoc,
    durationSeconds:
      video.durationSeconds && video.durationSeconds > 0 ? video.durationSeconds : null,
    publishedAt: video.publishedAt ? video.publishedAt.toISOString() : null,
  };
}

export function renderVideoSitemapXml(entries: VideoSitemapEntry[]): string {
  const urls = entries
    .map((entry) => {
      const loc = escapeXml(entry.pageUrl);
      const title = escapeXml(entry.title);
      const desc = escapeXml(entry.description);
      const thumb = entry.thumbnailLoc
        ? `      <video:thumbnail_loc>${escapeXml(entry.thumbnailLoc)}</video:thumbnail_loc>\n`
        : "";
      const content = entry.contentLoc
        ? `      <video:content_loc>${escapeXml(entry.contentLoc)}</video:content_loc>\n`
        : "";
      const player = entry.playerLoc
        ? `      <video:player_loc>${escapeXml(entry.playerLoc)}</video:player_loc>\n`
        : "";
      const duration = entry.durationSeconds
        ? `      <video:duration>${entry.durationSeconds}</video:duration>\n`
        : "";
      const published = entry.publishedAt
        ? `      <video:publication_date>${escapeXml(entry.publishedAt)}</video:publication_date>\n`
        : "";
      return `  <url>
    <loc>${loc}</loc>
    <video:video>
${thumb}      <video:title>${title}</video:title>
      <video:description>${desc}</video:description>
${content}${player}${duration}${published}      <video:family_friendly>no</video:family_friendly>
      <video:live>no</video:live>
    </video:video>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urls}
</urlset>`;
}
