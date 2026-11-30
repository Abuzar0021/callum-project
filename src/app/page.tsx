import Link from "next/link";
import { Suspense } from "react";
import { VideoGrid } from "@/components/video/VideoGrid";
import { VideoGridSkeleton } from "@/components/ui/Skeleton";
import { AdSlot } from "@/components/ads/AdSlot";
import { ButtonLink } from "@/components/ui/Button";
import { pageMetadata } from "@/lib/seo";
import { listCategories, listPublishedVideos } from "@/lib/videos";
export const dynamic = "force-dynamic";


export const metadata = pageMetadata({
  title: "Callum | Premium adult video discovery",
  description:
    "Discover curated adult video with clear rights and moderation metadata. Demo catalog for the Callum MVP.",
  path: "/",
});

async function HomeCatalog() {
  const [videos, categories] = await Promise.all([
    listPublishedVideos({ take: 8, order: "recent", cardsOnly: true }),
    listCategories(),
  ]);

  return (
    <>
      <section style={{ marginBottom: 36 }} className="motion-fade-up">
        <p className="type-meta" style={{ marginBottom: 10 }}>
          Demo catalog
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          {categories.map((c) =>
            c._count.videos > 0 ? (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="btn btn-ghost pressable"
                style={{ padding: "8px 12px" }}
              >
                {c.name}
                <span className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                  {c._count.videos}
                </span>
              </Link>
            ) : (
              <span
                key={c.slug}
                className="type-meta"
                style={{
                  padding: "8px 12px",
                  border: "1px solid var(--border)",
                  color: "var(--text-muted)",
                }}
              >
                {c.name} · empty
              </span>
            ),
          )}
        </div>
      </section>

      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            gap: 16,
            marginBottom: 18,
          }}
        >
          <h2 className="type-section" style={{ margin: 0 }}>
            Latest
          </h2>
          <Link href="/trending" className="nav-link">
            Trending
          </Link>
        </div>
        <VideoGrid videos={videos} />
      </section>

      <div style={{ marginTop: 40 }}>
        <AdSlot placement="HOME_INLINE" slug="home-inline-partner" />
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <div>
      <section className="motion-fade-up" style={{ marginBottom: 48, maxWidth: 720 }}>
        <p className="type-meta" style={{ marginBottom: 14 }}>
          Adults only
        </p>
        <h1 className="type-display" style={{ margin: "0 0 16px" }}>
          Callum
        </h1>
        <p className="type-body" style={{ margin: "0 0 24px", fontSize: "1.0625rem", maxWidth: 560 }}>
          Premium adult video discovery with honest catalog metadata, technical SEO,
          and a calm editorial interface. Content below is synthetic demo data.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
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
