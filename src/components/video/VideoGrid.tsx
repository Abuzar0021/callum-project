import { VideoCard, type VideoCardData } from "@/components/video/VideoCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export function VideoGrid({
  videos,
  emptyTitle = "No videos yet",
  emptyBody = "Nothing matches these filters in the demo catalog.",
}: {
  videos: VideoCardData[];
  emptyTitle?: string;
  emptyBody?: string;
}) {
  if (!videos.length) {
    return (
      <EmptyState
        title={emptyTitle}
        body={emptyBody}
        action={<ButtonLink href="/search" variant="ghost">Clear search</ButtonLink>}
      />
    );
  }

  return (
    <div
      className="motion-stagger"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 16,
      }}
    >
      {videos.map((video) => (
        <VideoCard key={video.slug} video={video} />
      ))}
    </div>
  );
}
