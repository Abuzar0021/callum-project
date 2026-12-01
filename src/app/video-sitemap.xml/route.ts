import { absoluteUrl } from "@/lib/site";
import { listIndexableVideos } from "@/lib/videos";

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
  // Demo / draft / unapproved titles stay out of the video sitemap.
  let videos: Awaited<ReturnType<typeof listIndexableVideos>> = [];
  try {
    videos = await listIndexableVideos({ take: 500 });
  } catch {
    videos = [];
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${videos
  .map((v) => {
    const loc = absoluteUrl(`/video/${v.slug}`);
    const thumb = v.thumbnailUrl ? absoluteUrl(v.thumbnailUrl) : "";
    const desc = escapeXml(v.description || v.title);
    const title = escapeXml(v.title);
    return `  <url>
    <loc>${loc}</loc>
    <video:video>
      <video:thumbnail_loc>${thumb}</video:thumbnail_loc>
      <video:title>${title}</video:title>
      <video:description>${desc}</video:description>
      ${v.durationSeconds ? `<video:duration>${v.durationSeconds}</video:duration>` : ""}
      ${v.publishedAt ? `<video:publication_date>${v.publishedAt.toISOString()}</video:publication_date>` : ""}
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
