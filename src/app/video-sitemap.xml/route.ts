import { absoluteUrl } from "@/lib/site";
import { listIndexableVideosResult } from "@/lib/videos";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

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

  const videos = result.data;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${videos
  .map((video) => {
    const loc = absoluteUrl(`/video/${video.slug}`);
    const thumb = video.thumbnailUrl ? absoluteUrl(video.thumbnailUrl) : "";
    const desc = escapeXml(video.description || video.title);
    const title = escapeXml(video.title);
    return `  <url>
    <loc>${loc}</loc>
    <video:video>
      <video:thumbnail_loc>${thumb}</video:thumbnail_loc>
      <video:title>${title}</video:title>
      <video:description>${desc}</video:description>
      ${video.durationSeconds ? `<video:duration>${video.durationSeconds}</video:duration>` : ""}
      ${video.publishedAt ? `<video:publication_date>${video.publishedAt.toISOString()}</video:publication_date>` : ""}
      <video:family_friendly>no</video:family_friendly>
      <video:live>no</video:live>
    </video:video>
  </url>`;
  })
  .join("\n")}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
