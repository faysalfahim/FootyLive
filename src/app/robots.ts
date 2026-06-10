/**
 * robots.txt (App Router). Allows crawling of all content, blocks the internal
 * JSON API routes (no SEO value, avoids wasted crawl budget), and points to the
 * sitemap. Host/sitemap use the canonical site URL.
 */

import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/config";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
