import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { VideoGrid } from "@/components/video/VideoGrid";
import { VideoGridSkeleton } from "@/components/ui/Skeleton";
import { AdSlot } from "@/components/ads/AdSlot";
import { ButtonLink } from "@/components/ui/Button";
import { CatalogNotice, DbUnavailableNotice } from "@/components/layout/DbStatus";
import { pageMetadata } from "@/lib/seo";
import { provisionalBrand } from "@/lib/brand";
import { isDatabaseConfigured } from "@/lib/db";
import { listCategoriesResult, listPublishedVideosResult } from "@/lib/videos";
export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Callum | Premium adult video discovery",
  description:
    "Discover curated adult video with clear rights and moderation metadata. Demo catalog for the Callum MVP.",
  path: "/",
});

async function HomeCatalog() {
  if (!isDatabaseConfigured()) {
    return <DbUnavailableNotice />;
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
    return failed ? (
      <CatalogNotice
        title="Catalog unavailable"
        body="The database is configured but queries failed. Check Postgres connectivity and application logs, then retry."
      />
    ) : (
      <DbUnavailableNotice />
    );
  }

  const videos = videosResult.data;
  const categories = categoriesResult.data;
  const featured = featuredResult.data;
  const lead = featured[0] ?? videos[0];

  return (
    <>
      {lead ? (
        <section className="home-feature motion-fade-up" aria-labelledby="feature-heading">
          <div className="home-feature-copy">
            <p className="type-meta">Featured · demo</p>
            <h2 id="feature-heading" className="type-title" style={{ margin: "10px 0 12px" }}>
              {lead.title}
            </h2>
            <p className="type-body" style={{ margin: "0 0 20px", maxWidth: 420 }}>
              Editorial shelf for the provisional {provisionalBrand.workingName} preview.
              Media below is synthetic and labeled until compliance approval.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <ButtonLink href={`/video/${lead.slug}`}>Open title</ButtonLink>
              <ButtonLink href="/watch" variant="ghost">
                Add to four view
              </ButtonLink>
            </div>
          </div>
          <Link href={`/video/${lead.slug}`} className="home-feature-media pressable">
            {lead.thumbnailUrl ? (
              <Image
                src={lead.thumbnailUrl}
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 560px"
                unoptimized
                style={{ objectFit: "cover" }}
                aria-hidden
              />
            ) : (
              <Image
                src={provisionalBrand.demoPosterSrc}
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 560px"
                unoptimized
                style={{ objectFit: "cover" }}
                aria-hidden
              />
            )}
            {lead.isDemo ? <span className="demo-badge home-feature-badge">Demo</span> : null}
          </Link>
        </section>
      ) : (
        <CatalogNotice
          title="Catalog empty"
          body="Database is configured but the demo catalog has no published titles yet. Run prisma db seed."
        />
      )}

      <section className="section-block" aria-labelledby="categories-heading">
        <div className="section-heading">
          <div>
            <p className="type-meta">Browse</p>
            <h2 id="categories-heading" className="type-section" style={{ margin: "8px 0 0" }}>
              Categories
            </h2>
          </div>
        </div>
        <ul className="ruled-list">
          {categories.map((c) => (
            <li key={c.slug}>
              {c._count.videos > 0 ? (
                <Link href={`/category/${c.slug}`} className="ruled-row">
                  <span className="ruled-row-label">{c.name}</span>
                  <span className="ruled-row-meta">{c._count.videos}</span>
                  <span className="ruled-row-arrow" aria-hidden>
                    →
                  </span>
                </Link>
              ) : (
                <div className="ruled-row is-disabled">
                  <span className="ruled-row-label">{c.name}</span>
                  <span className="ruled-row-meta">Empty</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="type-meta">Catalog</p>
            <h2 className="type-section" style={{ margin: "8px 0 0" }}>
              Latest
            </h2>
          </div>
          <Link href="/trending" className="nav-link">
            Trending →
          </Link>
        </div>
        <VideoGrid videos={videos} />
      </section>

      <section className="section-block home-watch-intro" aria-labelledby="watch-intro-heading">
        <div className="home-watch-intro-copy">
          <p className="type-meta">Signature tool</p>
          <h2 id="watch-intro-heading" className="type-section" style={{ margin: "8px 0 12px" }}>
            Four-view watch grid
          </h2>
          <p className="type-body" style={{ margin: "0 0 18px", maxWidth: 480 }}>
            Balanced 2×2 layout with independent mute, play, loop, and replace controls.
            Persistent locally. External embeds limited to supported hosts.
          </p>
          <ButtonLink href="/watch">Open watch grid</ButtonLink>
        </div>
        <div className="home-watch-preview" aria-hidden>
          <span />
          <span />
          <span />
          <span className="is-accent" />
        </div>
      </section>

      <div className="section-block">
        <AdSlot placement="HOME_INLINE" slug="home-inline-partner" />
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <div>
      <section className="home-hero motion-fade-up">
        <p className="type-meta" style={{ marginBottom: 14 }}>
          Adults only · demo catalog
        </p>
        <h1 className="type-display home-hero-title">
          <span className="home-hero-muted">Find.</span> Watch.{" "}
          <span className="home-hero-accent">Four-view.</span>
        </h1>
        <p className="type-body home-hero-lede">
          Calm editorial discovery for adult video: honest metadata, technical SEO, and a
          flagship four-view tool. Content below is synthetic until compliance approval.
        </p>
        <div className="home-hero-actions">
          <ButtonLink href="/watch">Open watch grid</ButtonLink>
          <ButtonLink href="/search" variant="ghost">
            Browse catalog
          </ButtonLink>
        </div>
      </section>

      <Suspense fallback={<VideoGridSkeleton count={8} />}>
        <HomeCatalog />
      </Suspense>
    </div>
  );
}
