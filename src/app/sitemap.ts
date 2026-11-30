import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { listCategories, listPublishedVideos } from "@/lib/videos";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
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
    priority: path === "" ? 1 : 0.6,
  }));

  try {
    const [categories, videos] = await Promise.all([
      listCategories(),
      listPublishedVideos({ take: 500 }),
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
