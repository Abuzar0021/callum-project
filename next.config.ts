import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Local demo posters are mostly SVG; components set unoptimized for .svg.
    // Enable IMAGE_OPTIMIZATION=0 only if a host rejects local optimization.
    unoptimized: process.env.IMAGE_OPTIMIZATION === "0",
  },
};

export default nextConfig;
