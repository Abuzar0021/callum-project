import type { NextConfig } from "next";

const isPreviewEnv = process.env.VERCEL_ENV !== "production";

const nextConfig: NextConfig = {
  images: {
    // Components mark SVG demos and remote import URLs as unoptimized.
    // Set IMAGE_OPTIMIZATION=0 to force global unoptimized mode.
    unoptimized: process.env.IMAGE_OPTIMIZATION === "0",
  },
  // Preview is intentionally noindex. The header must be fetchable on every
  // route (HTML, XML, APIs and public assets); robots.txt alone cannot prevent
  // indexing of a disallowed URL. Production behavior remains unchanged.
  async headers() {
    if (!isPreviewEnv) return [];

    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
