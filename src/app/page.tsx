import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { VideoGrid } from "@/components/video/VideoGrid";
import { VideoGridSkeleton } from "@/components/ui/Skeleton";
import { AdSlot } from "@/components/ads/AdSlot";
import { ButtonLink } from "@/components/ui/Button";
import { CatalogNotice, DbUnavailableNotice } from "@/components/layout/DbStatus";
import { HomeSearchStrip } from "@/components/home/HomeSearchStrip";
import { pageMetadata } from "@/lib/seo";
import { provisionalBrand } from "@/lib/brand";
import { isDatabaseConfigured } from "@/lib/db";
import { listCategoriesResult, listPublishedVideosResult } from "@/lib/videos";

export const dynamic = "force-dynamic";

const isPreviewEnv = process.env.VERCEL_ENV !== "production";

export const metadata = pageMetadata({
  title: `${provisionalBrand.workingName} | Adult discovery preview`,
  description: provisionalBrand.heroSupport,
  path: "/",
  absoluteTitle: true,
  noIndex: isPreviewEnv,
});

function HomeHero() {
  return (
    <section className="home-hero-bleed motion-fade-up" aria-labelledby="hero-brand">
      <div className="home-hero-media" aria-hidden>
        <Image
          src={provisionalBrand.heroBgSrc}
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "center" }}
        />
      </div>
      <div className="home-hero-overlay">
        <p className="type-meta home-hero-kicker">Adults only · design preview</p>
        <p id="hero-brand" className="home-hero-brand">
          {provisionalBrand.workingName}
        </p>
        <h1 className="type-display home-hero-title">{provisionalBrand.heroLine}</h1>
        <p className="type-body home-hero-lede">{provisionalBrand.heroSupport}</p>
        <div className="home-hero-actions">
          <ButtonLink href="/search">Search catalog</ButtonLink>
          <ButtonLink href="/watch" variant="ghost">
            Open four view
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function HomeHeroWithFeatured({ featuredHref }: { featuredHref?: string }) {
  return (
    <section className="home-hero-bleed motion-fade-up" aria-labelledby="hero-brand">
      <div className="home-hero-media" aria-hidden>
        <Image
          src={provisionalBrand.heroBgSrc}
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          style={{ objectFit: "cover", objectPosition: "center" }}
        />
      </div>
      <div className="home-hero-overlay">
        <p className="type-meta home-hero-kicker">Adults only · design preview</p>
        <p id="hero-brand" className="home-hero-brand">
          {provisionalBrand.workingName}
        </p>
        <h1 className="type-display home-hero-title">{provisionalBrand.heroLine}</h1>
        <p className="type-body home-hero-lede">{provisionalBrand.heroSupport}</p>
        <div className="home-hero-actions">
          {featuredHref ? (
            <ButtonLink href={featuredHref}>Open featured</ButtonLink>
          ) : (
            <ButtonLink href="/search">Search catalog</ButtonLink>
          )}
          <ButtonLink href="/watch" variant="ghost">
            Open four view
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

async function HomeContent() {
  if (!isDatabaseConfigured()) {
    return (
      <>
        <HomeHero />
        <div className="home-page-body">
          <DbUnavailableNotice />
        </div>
      </>
    );
  }

  const [videosResult, categoriesResult, featuredResult] = await Promise.all([
    listPublishedVideosResult({ take: 8, order: "recent", cardsOnly: true }),
    listCategoriesResult(),
    listPublishedVideosResult({ take: 1, order: "trending", cardsOnly: true }),
  ]);

  if (
    videosResult.status !== "ok" ||
    categoriesResult.status !== "ok" ||
    featuredResult.status !== "ok"
  ) {
    const failed =
      videosResult.status === "error" ||
      categoriesResult.status === "error" ||
      featuredResult.status === "error";
    return (
      <>
        <HomeHero />
        <div className="home-page-body">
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

  const videos = videosResult.data;
  const categories = categoriesResult.data;
  const featured = featuredResult.data;
  const lead = featured[0] ?? videos[0];

  return (
    <>
      <HomeHeroWithFeatured featuredHref={lead ? `/video/${lead.slug}` : undefined} />

      <div className="home-page-body">
        <HomeSearchStrip
          categories={categories.map((c) => ({
            slug: c.slug,
            name: c.name,
            count: c._count.videos,
          }))}
        />

        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="type-meta">Latest</p>
              <h2 className="type-section" style={{ margin: "8px 0 0" }}>
                Fresh from the shelf
              </h2>
            </div>
            <Link href="/trending" className="nav-link">
              Trending →
            </Link>
          </div>
          {videos.length > 0 ? (
            <VideoGrid videos={videos} />
          ) : (
            <CatalogNotice
              title="No titles yet"
              body="The catalog is connected but empty. Seed the demo fixtures to populate this shelf."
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
              Independent play, mute, and replace on a balanced 2×2 grid. Built for discovery,
              not clutter.
            </p>
            <ButtonLink href="/watch">Open watch grid</ButtonLink>
          </div>
          <div className="home-watch-preview" aria-hidden>
            {Array.from({ length: 4 }, (_, i) => {
              const video = videos[i];
              return (
                <span key={video?.slug ?? `slot-${i}`} className={i === 3 ? "is-accent" : undefined}>
                  {video?.thumbnailUrl ? (
                    <Image
                      src={video.thumbnailUrl}
                      alt=""
                      fill
                      unoptimized
                      sizes="120px"
                      style={{ objectFit: "cover" }}
                    />
                  ) : null}
                </span>
              );
            })}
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
