import type { Metadata } from "next";
import { absoluteUrl, siteConfig } from "@/lib/site";

export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const url = absoluteUrl(opts.path);
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noIndex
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
  publishedAt?: Date | null;
  durationSeconds?: number | null;
}) {
  const duration =
    video.durationSeconds && video.durationSeconds > 0
      ? `PT${Math.floor(video.durationSeconds / 60)}M${video.durationSeconds % 60}S`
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
    contentUrl: absoluteUrl(`/video/${video.slug}`),
    embedUrl: absoluteUrl(`/video/${video.slug}`),
    isFamilyFriendly: false,
  };
}
