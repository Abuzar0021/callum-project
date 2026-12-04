import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { VideoGrid } from "@/components/video/VideoGrid";
import { VideoGridSkeleton } from "@/components/ui/Skeleton";
import { AdSlot } from "@/components/ads/AdSlot";
import { ButtonLink } from "@/components/ui/Button";
import { CatalogNotice, DbUnavailableNotice } from "@/components/layout/DbStatus";
import { pageMetadata, videoJsonLd } from "@/lib/seo";
import { shouldUnoptimizeImage } from "@/lib/media";
import { isDemoFixtureMedia } from "@/lib/publishing";
import { formatDuration } from "@/lib/site";
import { resolveEntityResult, resolveListResult } from "@/lib/db-page-state";
import {
  getPublishedVideoResult,
  relatedVideosResult,
} from "@/lib/videos";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const state = resolveEntityResult(await getPublishedVideoResult(slug));
  if (state.kind === "error" || state.kind === "unconfigured") {
    return pageMetadata({
      title: "Video temporarily unavailable",
      description: "The catalog database could not be reached for this title.",
      path: `/video/${slug}`,
      noIndex: true,
    });
  }
  if (state.kind === "missing") {
    return pageMetadata({
      title: "Video not found",
      description: "This video is not available.",
      path: `/video/${slug}`,
      noIndex: true,
    });
  }
  const video = state.data;
  const isPreviewEnv = process.env.VERCEL_ENV !== "production";
  const demoMedia =
    isDemoFixtureMedia(video.streamUrl) ||
    isDemoFixtureMedia(video.thumbnailUrl) ||
    isDemoFixtureMedia(video.posterUrl);
  return pageMetadata({
    title: video.seoTitle ?? video.title,
    description: video.seoDescription ?? video.description ?? `${video.title} on Callum.`,
    path: `/video/${video.slug}`,
    // Demo fixtures, demo media paths, and preview deploys stay out of the index.
    noIndex: isPreviewEnv || video.isDemo || demoMedia,
  });
}

async function Related({
  videoId,
  categoryIds,
}: {
  videoId: string;
  categoryIds: string[];
}) {
  const state = resolveListResult(await relatedVideosResult(videoId, categoryIds, 4));
  if (state.kind === "error") {
    return (
      <section style={{ marginTop: 48 }}>
        <CatalogNotice
          title="Related titles unavailable"
          body="Related catalog titles could not be loaded. Retry after connectivity recovers."
        />
      </section>
    );
  }
  if (state.kind !== "ready") return null;
  return (
    <section style={{ marginTop: 48 }}>
      <h2 className="type-section" style={{ marginBottom: 16 }}>
        Related
      </h2>
      <VideoGrid videos={state.data} />
    </section>
  );
}

export default async function VideoPage({ params }: Props) {
  const { slug } = await params;
  const state = resolveEntityResult(await getPublishedVideoResult(slug));

  if (state.kind === "unconfigured") {
    return (
      <div>
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: slug, path: `/video/${slug}` },
          ]}
        />
        <DbUnavailableNotice />
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div>
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: slug, path: `/video/${slug}` },
          ]}
        />
        <CatalogNotice
          title="Video unavailable"
          body="The database is configured but this title could not be loaded. Check Postgres connectivity and retry."
        />
      </div>
    );
  }

  if (state.kind === "missing") notFound();

  const video = state.data;
  const duration = formatDuration(video.durationSeconds);
  const categoryIds = video.categories.map((c) => c.categoryId);

  return (
    <div>
      <JsonLd data={videoJsonLd(video)} />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          ...(video.categories[0]
            ? [
                {
                  name: video.categories[0].category.name,
                  path: `/category/${video.categories[0].category.slug}`,
                },
              ]
            : []),
          { name: video.title, path: `/video/${video.slug}` },
        ]}
      />

      <div className="video-detail-grid">
        <article className="motion-fade-up">
          <div
            className="video-card-media"
            style={{ marginBottom: 20, aspectRatio: "16 / 9" }}
          >
            {video.streamUrl ? (
              <video
                src={video.streamUrl}
                poster={video.posterUrl || video.thumbnailUrl || undefined}
                controls
                playsInline
                preload="metadata"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  background: "var(--surface)",
                }}
              >
                {video.title} demo stream
              </video>
            ) : video.posterUrl || video.thumbnailUrl ? (
              <Image
                src={video.posterUrl || video.thumbnailUrl || ""}
                alt={`${video.title} poster`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 760px"
                unoptimized={shouldUnoptimizeImage(video.posterUrl || video.thumbnailUrl)}
                style={{ objectFit: "cover" }}
              />
            ) : null}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
            <ButtonLink href={`/watch?slug=${encodeURIComponent(video.slug)}`}>
              Open in watch grid
            </ButtonLink>
            {video.streamUrl ? (
              <span className="type-meta" style={{ alignSelf: "center" }}>
                Demo stream available on this page
              </span>
            ) : null}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
            {video.isDemo ? <span className="demo-badge">Demo content</span> : null}
            {duration ? <span className="type-meta">{duration}</span> : null}
            <span className="type-meta">Rights: {video.rightsStatus.toLowerCase()}</span>
          </div>

          <h1 className="type-title" style={{ margin: "0 0 12px", maxWidth: "22ch" }}>
            {video.title}
          </h1>
          {video.description ? (
            <p className="type-body" style={{ margin: "0 0 20px", maxWidth: 640 }}>
              {video.description}
            </p>
          ) : null}

          <dl
            className="video-meta-list"
            style={{
              display: "grid",
              gap: 0,
              margin: "0 0 24px",
              fontSize: "0.875rem",
              borderTop: "1px solid var(--border)",
            }}
          >
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
              <dt className="type-meta" style={{ minWidth: 88 }}>
                Categories
              </dt>
              <dd style={{ margin: 0 }}>
                {video.categories.map((c) => (
                  <Link
                    key={c.category.slug}
                    href={`/category/${c.category.slug}`}
                    className="nav-link"
                    style={{ marginRight: 12 }}
                  >
                    {c.category.name}
                  </Link>
                ))}
              </dd>
            </div>
            {video.keywords.length ? (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                <dt className="type-meta" style={{ minWidth: 88 }}>
                  Keywords
                </dt>
                <dd style={{ margin: 0, color: "var(--text-muted)" }}>
                  {video.keywords.map((k) => k.keyword.label).join(", ")}
                </dd>
              </div>
            ) : null}
            {video.source ? (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                <dt className="type-meta" style={{ minWidth: 88 }}>
                  Source
                </dt>
                <dd style={{ margin: 0, color: "var(--text-muted)" }}>{video.source.name}</dd>
              </div>
            ) : null}
          </dl>

          <ButtonLink href={`/report?video=${video.slug}`} variant="ghost">
            Report this title
          </ButtonLink>
        </article>

        <aside>
          <AdSlot placement="VIDEO_SIDEBAR" slug="video-sidebar-partner" compact />
          <p className="type-body" style={{ marginTop: 18, fontSize: "0.875rem", lineHeight: 1.5 }}>
            Age and consent fields are recorded for catalog hygiene. This demo does not
            stream real adult media.
          </p>
        </aside>
      </div>

      <Suspense fallback={<div style={{ marginTop: 48 }}><VideoGridSkeleton count={4} /></div>}>
        <Related videoId={video.id} categoryIds={categoryIds} />
      </Suspense>
    </div>
  );
}
