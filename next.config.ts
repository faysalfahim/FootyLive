import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Team crests are served from api-sports' media CDN. Allowing them lets us
    // use next/image (sizing, lazy-loading, AVIF/WebP). The set of unique crest
    // URLs is small and highly repeated, so optimization stays well within the
    // Hobby tier's limits.
    remotePatterns: [
      { protocol: "https", hostname: "media.api-sports.io" },
      { protocol: "https", hostname: "*.api-sports.io" },
    ],
    // Modern formats first; smaller payloads → better LCP/CLS.
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
