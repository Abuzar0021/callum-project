import { Suspense } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { WatchGrid } from "@/components/grid/WatchGrid";
import { AdSlot } from "@/components/ads/AdSlot";
import { CatalogNotice, DbUnavailableNotice } from "@/components/layout/DbStatus";
import { pageMetadata } from "@/lib/seo";
import { isDatabaseConfigured } from "@/lib/db";
import { listPublishedVideosResult } from "@/lib/videos";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Watch grid",
  description:
    "Four-video watch grid with independent controls, library replace, and documented external embeds.",
  path: "/watch",
  noIndex: process.env.VERCEL_ENV !== "production",
});

type Props = { searchParams: Promise<{ slug?: string }> };

export default async function WatchPage({ searchParams }: Props) {
  const { slug: preferSlug } = await searchParams;
  const videosResult = await listPublishedVideosResult({ take: 24, cardsOnly: true });
  const library =
    videosResult.status === "ok"
      ? videosResult.data.map((v) => ({
          slug: v.slug,
          title: v.title,
          thumbnailUrl: v.thumbnailUrl,
          posterUrl: v.posterUrl,
          streamUrl: v.streamUrl,
          isDemo: v.isDemo,
        }))
      : [];

  return (
    <div>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Watch", path: "/watch" },
        ]}
      />
      <header className="motion-fade-up section-heading" style={{ marginBottom: 28, maxWidth: 720, alignItems: "start" }}>
        <div>
          <p className="type-meta" style={{ marginBottom: 8 }}>
            Signature experience
          </p>
          <h1 className="type-title" style={{ margin: "0 0 10px" }}>
            Four-video grid
          </h1>
          <p className="type-body" style={{ margin: 0 }}>
            Play up to four titles at once. Each slot has independent play, pause, mute, and loop.
            Replace from the library or a supported external embed. Choices persist locally.
          </p>
        </div>
      </header>
      {!isDatabaseConfigured() ? <DbUnavailableNotice /> : null}
      {videosResult.status === "error" ? (
        <CatalogNotice
          title="Library unavailable"
          body="The database is configured but the watch library failed to load. Check Postgres connectivity and retry."
        />
      ) : null}
      <div className="watch-layout">
        <WatchGrid library={library} preferSlug={preferSlug ?? null} />
        <Suspense
          fallback={
            <div className="skel" style={{ minHeight: 220 }}>
              <span className="skel-noise" />
              <span className="skel-pulse" />
            </div>
          }
        >
          <AdSlot placement="WATCH_INLINE" slug="watch-grid-promo" />
        </Suspense>
      </div>
    </div>
  );
}
