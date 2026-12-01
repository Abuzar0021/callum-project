import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { listCategories, listIndexableVideos } from "@/lib/videos";

/**
 * Production sitemap: published + approved + non-demo only.
 * Preview deployments still serve this file but robots.txt disallows crawling.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  try {
    const [categories, videos] = await Promise.all([
      listCategories(),
      listIndexableVideos({ take: 500 }),
    ]);

    const categoryRoutes = categories.map((c) => ({
      url: absoluteUrl(`/category/${c.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const videoRoutes = videos.map((v) => ({
      url: absoluteUrl(`/video/${v.slug}`),
      lastModified: v.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    return [...staticRoutes, ...categoryRoutes, ...videoRoutes];
  } catch {
    return staticRoutes;
  }
}
