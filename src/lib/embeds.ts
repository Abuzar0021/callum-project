/**
 * External embed policy for the four-video grid.
 *
 * Supported:
 * - Callum library (native HTML5 video from our catalog)
 * - YouTube public watch/embed URLs (iframe; starts muted, audio remains provider-controlled)
 * - Vimeo public URLs (iframe; starts muted, audio remains provider-controlled)
 *
 * Not supported (and never claimed as working):
 * - Adult tube networks that block or restrict third-party iframes
 *   (e.g. Pornhub, Xvideos, XNXX, SpankBang, and similar)
 * - Arbitrary remote MP4 / HLS URLs without CORS and rights clearance
 * - Sites that require signed partner embeds we do not have credentials for
 */

export type EmbedKind = "library" | "youtube" | "vimeo" | "unsupported";

export type ParsedEmbed =
  | { kind: "library"; videoSlug: string }
  | { kind: "youtube"; videoId: string; embedUrl: string }
  | { kind: "vimeo"; videoId: string; embedUrl: string }
  | { kind: "unsupported"; reason: string; input: string };

const YT =
  /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i;
const VIMEO = /(?:vimeo\.com\/(?:video\/)?|player\.vimeo\.com\/video\/)(\d+)/i;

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

export function parseExternalSource(input: string): ParsedEmbed {
  const raw = input.trim();
  if (!raw) {
    return { kind: "unsupported", reason: "Empty source.", input: raw };
  }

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

  const host = url.hostname.toLowerCase();
  if (BLOCKED_HOST_HINTS.some((h) => host.includes(h))) {
    return {
      kind: "unsupported",
      reason:
        "This adult tube host is not supported for third-party embeds. Use the Callum library instead.",
      input: raw,
    };
  }

  const yt = raw.match(YT);
  if (yt?.[1]) {
    const videoId = yt[1];
    return {
      kind: "youtube",
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}?enablejsapi=1&rel=0&modestbranding=1&mute=1`,
    };
  }

  const vm = raw.match(VIMEO);
  if (vm?.[1]) {
    const videoId = vm[1];
    return {
      kind: "vimeo",
      videoId,
      embedUrl: `https://player.vimeo.com/video/${videoId}?muted=1`,
    };
  }

  return {
    kind: "unsupported",
    reason:
      "Only Callum library titles, YouTube, and Vimeo embeds are supported in Milestone 2.",
    input: raw,
  };
}

export const EMBED_POLICY_SUMMARY =
  "Supported: Callum library, YouTube, Vimeo. Unsupported: adult tube iframes and arbitrary remote streams without clearance.";
