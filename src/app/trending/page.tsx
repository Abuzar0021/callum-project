import { Suspense } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { VideoGrid } from "@/components/video/VideoGrid";
import { VideoGridSkeleton } from "@/components/ui/Skeleton";
import { CatalogNotice, DbUnavailableNotice } from "@/components/layout/DbStatus";
import { pageMetadata } from "@/lib/seo";
import { isDatabaseConfigured } from "@/lib/db";
import { listPublishedVideosResult } from "@/lib/videos";
export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Trending",
  description:
    "Trending titles from the Callum demo catalog. Ranking uses internal demo scores, not invented public engagement stats.",
  path: "/trending",
});

async function TrendingList() {
  if (!isDatabaseConfigured()) {
    return <DbUnavailableNotice />;
  }

  const result = await listPublishedVideosResult({
    take: 16,
    order: "trending",
    cardsOnly: true,
  });

  if (result.status === "error") {
    return (
      <CatalogNotice
        title="Trending unavailable"
        body="The database is configured but trending queries failed. Check Postgres connectivity and retry."
      />
    );
  }

  if (result.status !== "ok") {
    return <DbUnavailableNotice />;
  }

  return <VideoGrid videos={result.data} emptyTitle="No trending titles" />;
}

export default function TrendingPage() {
  return (
    <div>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Trending", path: "/trending" },
        ]}
      />
      <header className="motion-fade-up section-heading" style={{ marginBottom: 28, maxWidth: 640, alignItems: "start" }}>
        <div>
          <p className="type-meta" style={{ marginBottom: 8 }}>
            Catalog
          </p>
          <h1 className="type-title" style={{ margin: "0 0 10px" }}>
            Trending
          </h1>
          <p className="type-body" style={{ margin: 0 }}>
            Ordered by an internal demo score for layout testing. Not a claim about real
            traffic or popularity.
          </p>
        </div>
      </header>
      <Suspense fallback={<VideoGridSkeleton count={8} />}>
        <TrendingList />
      </Suspense>
    </div>
  );
}
