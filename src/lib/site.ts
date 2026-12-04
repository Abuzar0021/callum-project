const isPreviewEnv = process.env.VERCEL_ENV !== "production";

function resolveSiteOrigin() {
  // Vercel Preview deployments must be self-canonical. Never let a shared
  // production SITE_URL leak into preview metadata or generated sitemaps.
  if (process.env.VERCEL_ENV === "preview") {
    const deploymentHost = process.env.VERCEL_URL;
    if (!deploymentHost) {
      throw new Error("Preview deployment hostname is unavailable");
    }

    let previewUrl: URL;
    try {
      previewUrl = new URL("https://" + deploymentHost);
    } catch {
      throw new Error("Preview deployment hostname is invalid");
    }

    if (
      previewUrl.protocol !== "https:" ||
      !previewUrl.hostname ||
      previewUrl.username ||
      previewUrl.password ||
      previewUrl.port ||
      previewUrl.pathname !== "/" ||
      previewUrl.search ||
      previewUrl.hash ||
      previewUrl.host !== deploymentHost
    ) {
      throw new Error("Preview deployment hostname is invalid");
    }

    return previewUrl.origin;
  }

  if (process.env.VERCEL_ENV === "production") {
    const configuredOrigin = process.env.SITE_URL?.trim();
    if (!configuredOrigin) {
      throw new Error("Production SITE_URL is required");
    }

    let productionUrl: URL;
    try {
      productionUrl = new URL(configuredOrigin);
    } catch {
      throw new Error("Production SITE_URL is invalid");
    }

    if (
      productionUrl.protocol !== "https:" ||
      !productionUrl.hostname ||
      productionUrl.username ||
      productionUrl.password ||
      productionUrl.port ||
      productionUrl.pathname !== "/" ||
      productionUrl.search ||
      productionUrl.hash ||
      productionUrl.origin !== configuredOrigin.replace(/\/$/, "")
    ) {
      throw new Error("Production SITE_URL is invalid");
    }

    return productionUrl.origin;
  }

  // Local development only.
  return process.env.SITE_URL?.trim() || "http://localhost:3000";
}

export const siteConfig = {
  /** Preview branch surfaces provisional VELAFOUR; production stays Callum until brand approval. */
  name: isPreviewEnv ? "VELAFOUR" : "Callum",
  tagline: "Premium adult video discovery",
  description: isPreviewEnv
    ? "VELAFOUR is a provisional adult discovery preview with labeled demo fixtures and a four-view watch grid."
    : "Callum is a premium adult video discovery product. Milestone 1 demo catalog with labeled synthetic content.",
  url: resolveSiteOrigin(),
};

export function absoluteUrl(path: string) {
  const base = siteConfig.url.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : "/" + path;
  return base + p;
}

export function formatDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m + ":" + String(s).padStart(2, "0");
}
