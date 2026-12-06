import Link from "next/link";
import Image from "next/image";
import { shouldUnoptimizeImage } from "@/lib/media";
import { formatDuration } from "@/lib/site";
import { resolveDemoThumbnail } from "@/lib/demo-media";

export type VideoCardData = {
  slug: string;
  title: string;
  thumbnailUrl?: string | null;
  durationSeconds?: number | null;
  isDemo?: boolean;
  categories?: { category: { name: string; slug: string } }[];
};

export function VideoCard({ video }: { video: VideoCardData }) {
  const duration = formatDuration(video.durationSeconds);
  const category = video.categories?.[0]?.category;
  const thumb =
    video.isDemo !== false
      ? resolveDemoThumbnail(video.slug, video.thumbnailUrl)
      : video.thumbnailUrl;

  return (
    <Link href={`/video/${video.slug}`} className="video-card">
      <div className="video-card-media">
        {thumb ? (
          <Image
            src={thumb}
            alt={`${video.title} poster`}
            fill
            sizes="(max-width: 768px) 50vw, 280px"
            unoptimized={shouldUnoptimizeImage(thumb)}
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", background: "var(--surface-raised)" }} />
        )}
        {duration ? <span className="duration-badge">{duration}</span> : null}
      </div>
      <h3 className="video-card-title">{video.title}</h3>
      <div className="video-card-meta">
        {category ? <span className="type-meta">{category.name}</span> : null}
        {video.isDemo ? <span className="demo-badge">Demo</span> : null}
      </div>
    </Link>
  );
}
