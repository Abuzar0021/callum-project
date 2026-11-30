import { Suspense } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { VideoGrid } from "@/components/video/VideoGrid";
import { VideoGridSkeleton } from "@/components/ui/Skeleton";
import { pageMetadata } from "@/lib/seo";
import { listPublishedVideos } from "@/lib/videos";
export const dynamic = "force-dynamic";


export const metadata = pageMetadata({
  title: "Trending",
  description:
    "Trending titles from the Callum demo catalog. Ranking uses internal demo scores, not invented public engagement stats.",
  path: "/trending",
});

async function TrendingList() {
  const videos = await listPublishedVideos({ take: 16, order: "trending", cardsOnly: true });
  return <VideoGrid videos={videos} emptyTitle="No trending titles" />;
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
      <header className="motion-fade-up" style={{ marginBottom: 28, maxWidth: 640 }}>
        <h1 className="type-title" style={{ margin: "0 0 10px" }}>
          Trending
        </h1>
        <p className="type-body" style={{ margin: 0 }}>
          Ordered by an internal demo score for layout testing. Not a claim about real
          traffic or popularity.
        </p>
      </header>
      <Suspense fallback={<VideoGridSkeleton count={8} />}>
        <TrendingList />
      </Suspense>
    </div>
  );
}
