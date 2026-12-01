import type { Metadata } from "next";
import { absoluteUrl, siteConfig } from "@/lib/site";

export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  /** Skip the root layout `%s | Callum` template (use when title already includes the brand). */
  absoluteTitle?: boolean;
}): Metadata {
  const url = absoluteUrl(opts.path);
  const previewEnv = process.env.VERCEL_ENV !== "production";
  // Preview defaults to noindex unless a caller explicitly passes noIndex: false.
  const noIndex = opts.noIndex ?? previewEnv;
  const titleAlreadyBranded =
    opts.absoluteTitle ||
    opts.title === siteConfig.name ||
    opts.title.includes(`| ${siteConfig.name}`) ||
    opts.title.startsWith(`${siteConfig.name} |`);
  return {
    title: titleAlreadyBranded ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: siteConfig.name,
      type: "website",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function videoJsonLd(video: {
  title: string;
  description?: string | null;
  slug: string;
  thumbnailUrl?: string | null;
  streamUrl?: string | null;
  publishedAt?: Date | null;
  durationSeconds?: number | null;
}) {
  const duration =
    video.durationSeconds && video.durationSeconds > 0
      ? `PT${Math.floor(video.durationSeconds / 60)}M${video.durationSeconds % 60}S`
      : undefined;

  const stream = video.streamUrl?.trim();
  const directMedia =
    stream && (stream.startsWith("/") || stream.startsWith("https://"))
      && /\.(mp4|webm|ogv)(?:[?#]|$)/i.test(stream)
      ? (stream.startsWith("/") ? absoluteUrl(stream) : stream)
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description ?? undefined,
    thumbnailUrl: video.thumbnailUrl
      ? absoluteUrl(video.thumbnailUrl)
      : undefined,
    uploadDate: video.publishedAt?.toISOString(),
    duration,
    contentUrl: directMedia,
    // No embedUrl: a normal video-detail page is not an iframe player.
    isFamilyFriendly: false,
  };
}
