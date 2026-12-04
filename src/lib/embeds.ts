/**
 * External embed policy for the four-video grid.
 *
 * Supported:
 * - Callum library (native HTML5 video from our catalog)
 * - YouTube public watch/embed/shorts/youtu.be URLs on approved hosts only
 *   (iframe starts with mute=1; audio remains provider-controlled inside the player)
 * - Vimeo public URLs on approved hosts only
 *   (iframe starts with muted=1; Vimeo Player embed query param — audio remains
 *   provider-controlled; Callum does not claim exclusive mute across embeds)
 *
 * Host allowlists are exact hostname matches (no suffix/substring lookalikes).
 * Video IDs are taken only from the parsed URL pathname/search for that host.
 *
 * HTTPS is required for remote embeds. Plain `http:` is rejected (no local-dev
 * http exception for third-party embed hosts). Library slugs remain non-URL.
 *
 * Not supported (and never claimed as working):
 * - Adult tube networks that block or restrict third-party iframes
 *   (e.g. Pornhub, Xvideos, XNXX, SpankBang, and similar)
 * - Arbitrary remote MP4 / HLS URLs without CORS and rights clearance
 * - Sites that require signed partner embeds we do not have credentials for
 * - Deceptive URLs whose path contains "youtube.com" / "vimeo.com" on another host
 */

export type EmbedKind = "library" | "youtube" | "vimeo" | "unsupported";

export type ParsedEmbed =
  | { kind: "library"; videoSlug: string }
  | { kind: "youtube"; videoId: string; embedUrl: string }
  | { kind: "vimeo"; videoId: string; embedUrl: string }
  | { kind: "unsupported"; reason: string; input: string };

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);

const VIMEO_HOSTS = new Set([
  "vimeo.com",
  "www.vimeo.com",
  "player.vimeo.com",
]);

const BLOCKED_HOST_HINTS = [
  "pornhub",
  "xvideos",
  "xnxx",
  "spankbang",
  "xhamster",
  "redtube",
  "youporn",
  "tube8",
];

const YT_ID = /^[A-Za-z0-9_-]{6,}$/;
const VIMEO_ID = /^\d{6,12}$/;

function youtubeEmbedUrl(videoId: string) {
  return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&rel=0&modestbranding=1&mute=1`;
}

function vimeoEmbedUrl(videoId: string) {
  // Vimeo Player embed supports `muted=1` on player.vimeo.com (initial muted startup).
  // Runtime unmute is controlled inside the provider iframe, not by Callum slot mute.
  return `https://player.vimeo.com/video/${videoId}?muted=1`;
}

function extractYoutubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  const path = url.pathname;

  if (host === "youtu.be" || host === "www.youtu.be") {
    const id = path.replace(/^\//, "").split("/")[0] || "";
    return YT_ID.test(id) ? id : null;
  }

  if (path.startsWith("/embed/") || path.startsWith("/shorts/")) {
    const id = path.split("/")[2] || "";
    return YT_ID.test(id) ? id : null;
  }

  if (path === "/watch" || path.startsWith("/watch/")) {
    const id = url.searchParams.get("v") || "";
    return YT_ID.test(id) ? id : null;
  }

  return null;
}

function extractVimeoId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "player.vimeo.com") {
    // /video/<id>
    if (parts[0] === "video" && parts[1] && VIMEO_ID.test(parts[1])) {
      return parts[1];
    }
    return null;
  }

  // vimeo.com/<id> or vimeo.com/video/<id>
  if (parts[0] === "video" && parts[1] && VIMEO_ID.test(parts[1])) {
    return parts[1];
  }
  if (parts[0] && VIMEO_ID.test(parts[0]) && parts.length === 1) {
    return parts[0];
  }
  return null;
}

export function parseExternalSource(input: string): ParsedEmbed {
  const raw = input.trim();
  if (!raw) {
    return { kind: "unsupported", reason: "Empty source.", input: raw };
  }

  // Library titles are plain slugs (no scheme, no dots).
  if (!/^https?:\/\//i.test(raw) && !raw.includes(".")) {
    return { kind: "library", videoSlug: raw };
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return {
      kind: "unsupported",
      reason: "Not a valid URL or library slug.",
      input: raw,
    };
  }

  if (url.username || url.password) {
    return {
      kind: "unsupported",
      reason: "URLs with embedded credentials are not allowed.",
      input: raw,
    };
  }

  if (url.protocol !== "https:") {
    return {
      kind: "unsupported",
      reason: "Only HTTPS embed URLs are accepted.",
      input: raw,
    };
  }

  // Reject unexpected ports (default HTTPS has empty port).
  if (url.port && url.port !== "443") {
    return {
      kind: "unsupported",
      reason: "Unexpected port is not allowed for embed sources.",
      input: raw,
    };
  }

  const host = url.hostname.toLowerCase();

  if (BLOCKED_HOST_HINTS.some((h) => host.includes(h))) {
    return {
      kind: "unsupported",
      reason:
        "This adult tube host is not supported for third-party embeds. Use the Callum library instead.",
      input: raw,
    };
  }

  if (YOUTUBE_HOSTS.has(host)) {
    const videoId = extractYoutubeId(url);
    if (!videoId) {
      return {
        kind: "unsupported",
        reason: "YouTube URL is on an approved host but has no usable video id.",
        input: raw,
      };
    }
    return {
      kind: "youtube",
      videoId,
      embedUrl: youtubeEmbedUrl(videoId),
    };
  }

  if (VIMEO_HOSTS.has(host)) {
    const videoId = extractVimeoId(url);
    if (!videoId) {
      return {
        kind: "unsupported",
        reason: "Vimeo URL is on an approved host but has no usable video id.",
        input: raw,
      };
    }
    return {
      kind: "vimeo",
      videoId,
      embedUrl: vimeoEmbedUrl(videoId),
    };
  }

  return {
    kind: "unsupported",
    reason:
      "Only Callum library titles and HTTPS YouTube/Vimeo URLs on approved hosts are supported.",
    input: raw,
  };
}

export const EMBED_POLICY_SUMMARY =
  "Supported: Callum library, YouTube, Vimeo (approved HTTPS hosts only; embeds start muted, audio is provider-controlled). Unsupported: adult tube iframes, deceptive/lookalike hosts, and arbitrary remote streams without clearance.";
