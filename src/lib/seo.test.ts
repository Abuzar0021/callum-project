import { afterEach, describe, expect, it } from "vitest";
import { breadcrumbJsonLd, pageMetadata, videoJsonLd } from "@/lib/seo";

describe("seo helpers", () => {
  const originalVercelEnv = process.env.VERCEL_ENV;

  afterEach(() => {
    if (originalVercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = originalVercelEnv;
  });

  it("builds breadcrumb json-ld", () => {
    const data = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Editorial", path: "/category/editorial" },
    ]);
    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toHaveLength(2);
  });

  it("builds video json-ld without inventing stats", () => {
    const data = videoJsonLd({
      title: "Amber Room Study",
      description: "Demo title",
      slug: "amber-room-study",
      thumbnailUrl: "/media/demo/amber-room.svg",
      streamUrl: "/media/demo/clips/amber-room.mp4",
      publishedAt: new Date("2026-01-15T12:00:00Z"),
      durationSeconds: 4,
    });
    expect(data["@type"]).toBe("VideoObject");
    expect(data.isFamilyFriendly).toBe(false);
    expect(data.duration).toBe("PT0M4S");
    expect(data.contentUrl).toContain("/media/demo/clips/amber-room.mp4");
    expect(data).not.toHaveProperty("embedUrl");
    expect(data).not.toHaveProperty("interactionStatistic");
  });

  it("defaults preview metadata to noindex", () => {
    process.env.VERCEL_ENV = "preview";
    const meta = pageMetadata({
      title: "Trending",
      description: "Demo trending",
      path: "/trending",
    });
    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("allows production index when noIndex omitted", () => {
    process.env.VERCEL_ENV = "production";
    const meta = pageMetadata({
      title: "Trending",
      description: "Demo trending",
      path: "/trending",
    });
    expect(meta.robots).toEqual({ index: true, follow: true });
  });
});
