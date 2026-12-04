import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { listCategoriesResult, listIndexableVideosResult } from "@/lib/videos";

// Resolve the sitemap at request time so a transient Neon outage cannot be
// baked into a successful, incomplete static sitemap during a build.
export const dynamic = "force-dynamic";

/**
 * Production sitemap: published + approved + non-demo only.
 * Preview deployments still serve this file but robots.txt disallows crawling.
 * A missing/unreachable catalog is an unavailable sitemap, never a successful
 * static-only sitemap that silently omits approved dynamic URLs.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categoryResult, videoResult] = await Promise.all([
    listCategoriesResult(),
    listIndexableVideosResult({ take: 500 }),
  ]);

  if (categoryResult.status !== "ok" || videoResult.status !== "ok") {
    // Keep database/Prisma details out of the response and server error text.
    throw new Error("Sitemap temporarily unavailable: catalog database is not ready");
  }

  const staticRoutes = [
    "",
    "/categories",
    "/watch",
    "/trending",
    "/search",
    "/privacy",
    "/terms",
    "/content-policy",
    "/report",
  ].map((path) => ({
    url: absoluteUrl(path || "/"),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/categories" ? 0.75 : 0.6,
  }));

  const categoryRoutes = categoryResult.data.map((category) => ({
    url: absoluteUrl(`/category/${category.slug}`),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const videoRoutes = videoResult.data.map((video) => ({
    url: absoluteUrl(`/video/${video.slug}`),
    lastModified: video.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...videoRoutes];
}
