import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "./robots";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Preview crawl controls", () => {
  it("allows crawling so bots can fetch the Preview noindex directives", () => {
    vi.stubEnv("VERCEL_ENV", "preview");

    expect(robots()).toEqual({
      rules: [
        {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin", "/admin/", "/api/"],
        },
      ],
    });
  });

  it("keeps production crawl rules and sitemap configuration", () => {
    vi.stubEnv("VERCEL_ENV", "production");

    const result = robots();
    expect(result.rules).toEqual([
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/"],
      },
    ]);
    expect(result.sitemap).toContain("/sitemap.xml");
  });

  it("adds global noindex response headers only in Preview", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.resetModules();
    const previewConfig = (await import("../../next.config")).default;
    const previewHeaders = await previewConfig.headers?.();

    expect(previewHeaders).toEqual([
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ]);

    vi.stubEnv("VERCEL_ENV", "production");
    vi.resetModules();
    const productionConfig = (await import("../../next.config")).default;
    const productionHeaders = await productionConfig.headers?.();

    expect(productionHeaders).toEqual([]);
  });
});
