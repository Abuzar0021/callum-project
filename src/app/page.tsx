import Link from "next/link";
import { Suspense } from "react";
import { VideoGrid } from "@/components/video/VideoGrid";
import { VideoGridSkeleton } from "@/components/ui/Skeleton";
import { AdSlot } from "@/components/ads/AdSlot";
import { ButtonLink } from "@/components/ui/Button";
import { CatalogNotice, DbUnavailableNotice } from "@/components/layout/DbStatus";
import { HomeHero } from "@/components/home/HomeHero";
import { FeaturedConceptGrid } from "@/components/home/FeaturedConceptGrid";
import { HomeFilters } from "@/components/home/HomeFilters";
import { pageMetadata } from "@/lib/seo";
import { provisionalBrand } from "@/lib/brand";
import { isDatabaseConfigured } from "@/lib/db";
import { listCategoriesResult, listPublishedVideosResult } from "@/lib/videos";
import { resolveDemoThumbnail } from "@/lib/demo-media";

export const dynamic = "force-dynamic";

const isPreviewEnv = process.env.VERCEL_ENV !== "production";

export const metadata = pageMetadata({
  title: `${provisionalBrand.workingName} | Adult video discovery preview`,
  description: provisionalBrand.heroSupport,
  path: "/",
  absoluteTitle: true,
  noIndex: isPreviewEnv,
});

function withDemoThumbs<T extends { slug: string; thumbnailUrl?: string | null; isDemo?: boolean }>(
  videos: T[],
) {
  return videos.map((v) => ({
    ...v,
    thumbnailUrl: v.isDemo ? resolveDemoThumbnail(v.slug, v.thumbnailUrl) : v.thumbnailUrl,
  }));
}

async function HomeContent() {
  if (!isDatabaseConfigured()) {
    return (
      <>
        <HomeHero />
        <FeaturedConceptGrid />
        <div className="home-page-body">
          <HomeFilters categories={[]} />
          <DbUnavailableNotice />
        </div>
      </>
    );
  }

  const [videosResult, categoriesResult] = await Promise.all([
    listPublishedVideosResult({ take: 8, order: "recent", cardsOnly: true }),
    listCategoriesResult(),
  ]);

  if (videosResult.status !== "ok" || categoriesResult.status !== "ok") {
    const failed = videosResult.status === "error" || categoriesResult.status === "error";
    return (
      <>
        <HomeHero />
        <FeaturedConceptGrid />
        <div className="home-page-body">
          <HomeFilters categories={[]} />
          {failed ? (
            <CatalogNotice
              title="Catalog unavailable"
              body="The database is configured but queries failed. Check Postgres connectivity and application logs, then retry."
            />
          ) : (
            <DbUnavailableNotice />
          )}
        </div>
      </>
    );
  }

  const videos = withDemoThumbs(videosResult.data);
  const categories = categoriesResult.data;

  return (
    <>
      <HomeHero />
      <FeaturedConceptGrid />

      <div className="home-page-body">
        <HomeFilters
          categories={categories.map((c) => ({
            slug: c.slug,
            name: c.name,
            count: c._count.videos,
          }))}
        />

        <section className="section-block" aria-labelledby="shelf-latest-heading">
          <div className="section-heading">
            <div>
              <p className="type-meta">Sample catalog</p>
              <h2 id="shelf-latest-heading" className="type-section" style={{ margin: "8px 0 0" }}>
                Fresh from the shelf
              </h2>
              <p className="type-body" style={{ margin: "10px 0 0", maxWidth: 480 }}>
                Demo titles with local sample streams when clips are present. Otherwise the card
                still opens an honest detail page — not fabricated partner footage.
              </p>
            </div>
            <Link href="/trending" className="nav-link">
              Trending →
            </Link>
          </div>
          {videos.length > 0 ? (
            <VideoGrid
              videos={videos}
              emptyTitle="Sample catalog empty"
              emptyBody="Seed the demo fixtures or publish titles to populate this shelf."
            />
          ) : (
            <CatalogNotice
              title="Sample catalog — media integrations pending"
              body="No published demo titles are available yet. Concept portraits above are visual placeholders only."
            />
          )}
        </section>

        <section className="section-block home-watch-intro" aria-labelledby="watch-intro-heading">
          <div className="home-watch-intro-copy">
            <p className="type-meta">Four view</p>
            <h2 id="watch-intro-heading" className="type-section" style={{ margin: "8px 0 12px" }}>
              Compare four streams at once
            </h2>
            <p className="type-body" style={{ margin: "0 0 18px", maxWidth: 480 }}>
              Independent play, mute, and replace on a balanced 2×2 grid. Built for discovery
              browsing — not fake tiles.
            </p>
            <ButtonLink href="/watch">Open watch grid</ButtonLink>
          </div>
        </section>

        <div className="section-block">
          <AdSlot placement="HOME_INLINE" slug="home-inline-partner" />
        </div>
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="home-page">
      <Suspense
        fallback={
          <>
            <HomeHero />
            <FeaturedConceptGrid />
            <div className="home-page-body">
              <VideoGridSkeleton count={8} />
            </div>
          </>
        }
      >
        <HomeContent />
      </Suspense>
    </div>
  );
}
