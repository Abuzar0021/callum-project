import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Components mark SVG demos and remote import URLs as unoptimized.
    // Set IMAGE_OPTIMIZATION=0 to force global unoptimized mode.
    unoptimized: process.env.IMAGE_OPTIMIZATION === "0",
  },
};

export default nextConfig;
