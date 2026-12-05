import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const listCategoriesResult = vi.hoisted(() => vi.fn());
const listIndexableVideosResult = vi.hoisted(() => vi.fn());

vi.mock("@/lib/videos", () => ({
  listCategoriesResult,
  listIndexableVideosResult,
}));

vi.mock("@/lib/site", () => ({
  absoluteUrl: (path: string) => `https://preview-host.example${path.startsWith("/") ? path : `/${path}`}`,
}));

afterEach(() => {
  vi.resetModules();
  listCategoriesResult.mockReset();
  listIndexableVideosResult.mockReset();
  delete process.env.VIDEO_SITEMAP_CONTENT_HOSTS;
});

describe("sitemap.ts failure vs empty success", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("returns static routes only when both queries succeed with empty catalogs", async () => {
    listCategoriesResult.mockResolvedValue({ status: "ok", data: [] });
    listIndexableVideosResult.mockResolvedValue({ status: "ok", data: [] });
    const sitemap = (await import("@/app/sitemap")).default;
    const entries = await sitemap();
    expect(entries.some((e) => e.url.endsWith("/categories"))).toBe(true);
    expect(entries.every((e) => !e.url.includes("/video/"))).toBe(true);
    expect(entries.every((e) => !e.url.includes("/category/"))).toBe(true);
  });

  it("includes approved published non-demo category and video URLs on success", async () => {
    listCategoriesResult.mockResolvedValue({
      status: "ok",
      data: [{ slug: "editorial", name: "Editorial" }],
    });
    listIndexableVideosResult.mockResolvedValue({
      status: "ok",
      data: [
        {
          slug: "licensed-title",
          title: "Licensed Title",
          description: "Approved non-demo",
          thumbnailUrl: "/media/licensed/thumb.jpg",
          durationSeconds: 12,
          publishedAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-02T00:00:00.000Z"),
          streamUrl: "https://cdn.example/licensed.mp4",
        },
      ],
    });
    const sitemap = (await import("@/app/sitemap")).default;
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain("https://preview-host.example/category/editorial");
    expect(urls).toContain("https://preview-host.example/video/licensed-title");
    expect(urls.every((u) => u.startsWith("https://preview-host.example"))).toBe(true);
    expect(urls.join("\n")).not.toMatch(/lemon\.vercel\.app|approved-production/i);
  });

  it("throws a sanitized error on configured DB failure (does not emit static-only sitemap)", async () => {
    listCategoriesResult.mockResolvedValue({ status: "ok", data: [] });
    listIndexableVideosResult.mockResolvedValue({
      status: "error",
      message: "PrismaClientInitializationError: P1001 can't reach database server at neon-host",
    });
    const sitemap = (await import("@/app/sitemap")).default;
    await expect(sitemap()).rejects.toThrow(
      "Sitemap temporarily unavailable: catalog database is not ready",
    );
    await expect(sitemap()).rejects.not.toThrow(/Prisma|P1001|neon-host|SQL/i);
  });

  it("throws a sanitized error when DB is unconfigured", async () => {
    listCategoriesResult.mockResolvedValue({ status: "unconfigured" });
    listIndexableVideosResult.mockResolvedValue({ status: "ok", data: [] });
    const sitemap = (await import("@/app/sitemap")).default;
    await expect(sitemap()).rejects.toThrow(
      "Sitemap temporarily unavailable: catalog database is not ready",
    );
  });
});

describe("video-sitemap.xml failure vs empty success", () => {
  it("emits XML with zero <url> entries on successful empty catalog", async () => {
    listIndexableVideosResult.mockResolvedValue({ status: "ok", data: [] });
    const { GET } = await import("@/app/video-sitemap.xml/route");
    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("<urlset");
    expect(body).not.toContain("<url>");
    expect(body).not.toMatch(/Prisma|P1001|SQL/i);
  });

  it("includes content_loc for allowlisted HTTPS MP4 and normalizes relative thumbnails", async () => {
    process.env.VIDEO_SITEMAP_CONTENT_HOSTS = "cdn.example";
    listIndexableVideosResult.mockResolvedValue({
      status: "ok",
      data: [
        {
          slug: "licensed-title",
          title: "Licensed Title",
          description: "Approved non-demo",
          thumbnailUrl: "/media/licensed/thumb.jpg",
          durationSeconds: 12,
          publishedAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-02T00:00:00.000Z"),
          streamUrl: "https://cdn.example/licensed.mp4",
        },
      ],
    });
    const { GET } = await import("@/app/video-sitemap.xml/route");
    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("https://preview-host.example/video/licensed-title");
    expect(body).toContain("<video:title>Licensed Title</video:title>");
    expect(body).toContain(
      "<video:content_loc>https://cdn.example/licensed.mp4</video:content_loc>",
    );
    expect(body).not.toContain("<video:player_loc>");
    expect(body).toContain(
      "<video:thumbnail_loc>https://preview-host.example/media/licensed/thumb.jpg</video:thumbnail_loc>",
    );
    expect(body).not.toMatch(/lemon\.vercel\.app|media\/demo|amber-room/i);
  });

  it("filters rows lacking a locator when content-host allowlist is absent (fail closed)", async () => {
    delete process.env.VIDEO_SITEMAP_CONTENT_HOSTS;
    listIndexableVideosResult.mockResolvedValue({
      status: "ok",
      data: [
        {
          slug: "licensed-title",
          title: "Licensed Title",
          description: "Approved non-demo",
          thumbnailUrl: "/media/licensed/thumb.jpg",
          durationSeconds: 12,
          publishedAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-02T00:00:00.000Z"),
          streamUrl: "https://cdn.example/licensed.mp4",
        },
      ],
    });
    const { GET } = await import("@/app/video-sitemap.xml/route");
    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("<urlset");
    expect(body).not.toContain("<url>");
    expect(body).not.toContain("content_loc");
  });

  it("emits player_loc for proven YouTube embeds without inventing content_loc", async () => {
    process.env.VIDEO_SITEMAP_CONTENT_HOSTS = "cdn.example";
    listIndexableVideosResult.mockResolvedValue({
      status: "ok",
      data: [
        {
          slug: "yt-title",
          title: "YT Title",
          description: "Supported embed",
          thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
          durationSeconds: 8,
          publishedAt: new Date("2026-01-01T00:00:00.000Z"),
          updatedAt: new Date("2026-01-02T00:00:00.000Z"),
          streamUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        },
      ],
    });
    const { GET } = await import("@/app/video-sitemap.xml/route");
    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain("<video:player_loc>");
    expect(body).toContain("youtube.com/embed/dQw4w9WgXcQ");
    expect(body).not.toContain("<video:content_loc>");
  });

  it("returns sanitized 503 + no-store + noindex on configured DB error", async () => {
    listIndexableVideosResult.mockResolvedValue({
      status: "error",
      message: "PrismaClientKnownRequestError: raw SQL boom",
    });
    const { GET } = await import("@/app/video-sitemap.xml/route");
    const res = await GET();
    expect(res.status).toBe(503);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    const body = await res.text();
    expect(body).toBe("Video sitemap temporarily unavailable");
    expect(body).not.toMatch(/Prisma|SQL|boom/i);
  });

  it("returns sanitized 503 for unconfigured DB (not empty XML)", async () => {
    listIndexableVideosResult.mockResolvedValue({ status: "unconfigured" });
    const { GET } = await import("@/app/video-sitemap.xml/route");
    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.text()).not.toContain("<urlset");
  });
});

describe("listIndexableVideosResult exclusion contract (query shape)", () => {
  it("documents that indexable query requires published+approved+non-demo and excludes /media/demo paths", async () => {
    // Source-level contract: helper is used by both sitemaps; exclusion lives in the Prisma where.
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const src = readFileSync(resolve(process.cwd(), "src/lib/videos.ts"), "utf8");
    expect(src).toContain("listIndexableVideosResult");
    expect(src).toContain("isDemo: false");
    expect(src).toContain('streamUrl: { startsWith: "/media/demo/" }');
    expect(src).toContain('thumbnailUrl: { startsWith: "/media/demo/" }');
    expect(src).toContain('posterUrl: { startsWith: "/media/demo/" }');
    expect(src).toContain("publishStatus: PublishStatus.PUBLISHED");
    expect(src).toContain("moderationStatus: ModerationStatus.APPROVED");
  });
});
