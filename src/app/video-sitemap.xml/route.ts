import { absoluteUrl } from "@/lib/site";
import {
  buildVideoSitemapEntry,
  parseContentHostAllowlist,
  renderVideoSitemapXml,
} from "@/lib/video-sitemap-media";
import { listIndexableVideosResult } from "@/lib/videos";

export const dynamic = "force-dynamic";

export async function GET() {
  // Never turn a database outage or missing configuration into a valid but
  // misleading empty video sitemap. Demo/draft/unapproved media is excluded
  // in the database query itself.
  const result = await listIndexableVideosResult({ take: 500 });

  if (result.status !== "ok") {
    return new Response("Video sitemap temporarily unavailable", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  const allowlist = parseContentHostAllowlist();
  const entries = result.data
    .map((video) => buildVideoSitemapEntry(video, absoluteUrl, allowlist))
    .filter((entry): entry is NonNullable<typeof entry> => entry != null);

  // Successful empty XML is intentional when the catalog is demo-only or no
  // row has an allowlisted content_loc / proven embed player_loc.
  const body = renderVideoSitemapXml(entries);

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
