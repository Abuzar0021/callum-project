import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("site origin selection", () => {
  it("uses the Vercel deployment hostname for preview even when SITE_URL is production", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "callum-preview-example.vercel.app");
    vi.stubEnv("SITE_URL", "https://approved-production.example");

    const { absoluteUrl, siteConfig } = await import("@/lib/site");

    expect(siteConfig.url).toBe("https://callum-preview-example.vercel.app");
    expect(absoluteUrl("/sitemap.xml")).toBe(
      "https://callum-preview-example.vercel.app/sitemap.xml",
    );
    expect(absoluteUrl("/sitemap.xml")).not.toContain("approved-production.example");
  });

  it("does not fall back to production SITE_URL when a preview hostname is missing", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "");
    vi.stubEnv("SITE_URL", "https://approved-production.example");

    await expect(import("@/lib/site")).rejects.toThrow(
      "Preview deployment hostname is unavailable",
    );
  });

  it("rejects an unsafe preview hostname", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "https://attacker.example/path");
    vi.stubEnv("SITE_URL", "https://approved-production.example");

    await expect(import("@/lib/site")).rejects.toThrow(
      "Preview deployment hostname is invalid",
    );
  });

  it("keeps the approved SITE_URL in production", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_URL", "https://approved-production.example");

    const { absoluteUrl } = await import("@/lib/site");

    expect(absoluteUrl("/")).toBe("https://approved-production.example/");
  });

  it.each(["", "   "])("fails closed when production SITE_URL is missing or blank (%j)", async (value) => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_URL", value);

    await expect(import("@/lib/site")).rejects.toThrow(
      "Production SITE_URL is required",
    );
  });

  it.each([
    "not a url",
    "http://approved-production.example",
    "https://user:secret@approved-production.example",
    "https://approved-production.example/path",
    "https://approved-production.example?preview=1",
  ])("rejects an unsafe production SITE_URL: %s", async (value) => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_URL", value);

    await expect(import("@/lib/site")).rejects.toThrow(
      "Production SITE_URL is invalid",
    );
  });

  it("keeps localhost behavior in local development", async () => {
    vi.stubEnv("VERCEL_ENV", "development");
    vi.stubEnv("SITE_URL", "");

    const { absoluteUrl } = await import("@/lib/site");

    expect(absoluteUrl("/categories")).toBe("http://localhost:3000/categories");
  });
});
