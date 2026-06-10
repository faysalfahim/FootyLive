/**
 * sitemap.xml (App Router). Covers static routes + dynamic league and match URLs.
 *
 * Crash-proof + quota-safe by design:
 *   - `revalidate = 3600` regenerates this route at most once per hour, so crawls
 *     don't re-run it (or the fixture fetch) on every request.
 *   - Static + league routes are built purely from config and NEVER depend on an
 *     API call, so they're always present.
 *   - The match-URL fetch reuses the cached data-layer function `getFixturesByDate`
 *     (never the external API directly) and is wrapped in try/catch: on any error
 *     we log and fall back to static routes only, so this route can't return 500.
 *
 * Note: news cards link OUT to publishers, so the only news URL we own is the
 * /news listing (we never put third-party URLs in our own sitemap).
 */

import type { MetadataRoute } from "next";
import { getSiteUrl, LEAGUES } from "@/config";
import { getFixturesByDate } from "@/lib/api";
import { todayISO } from "@/lib/utils";

export const revalidate = 3600; // 1 hour

/** Cap match URLs so the sitemap stays lean even on a busy fixture day. */
const MAX_MATCH_URLS = 100;

/** Always return a valid Date for lastModified (guards against a bad ISO value). */
function safeDate(iso: string, fallback: Date): Date {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  // 1. Static routes — config-only, never depend on the API.
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${base}/scores`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/standings`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/transfers`, lastModified: now, changeFrequency: "daily", priority: 0.6 },
    { url: `${base}/news`, lastModified: now, changeFrequency: "hourly", priority: 0.7 },
  ];

  // 2. League routes — also config-only.
  const leagueRoutes: MetadataRoute.Sitemap = LEAGUES.map((l) => ({
    url: `${base}/league/${l.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // 3. Match routes — best-effort. Any failure leaves only the static routes,
  //    so the sitemap can never throw a 500.
  let matchRoutes: MetadataRoute.Sitemap = [];
  try {
    const fixtures = await getFixturesByDate(todayISO()); // cached data-layer call
    matchRoutes = fixtures
      .slice() // don't mutate the cached array
      .sort((a, b) => b.timestamp - a.timestamp) // most-recent kickoffs first
      .slice(0, MAX_MATCH_URLS)
      .map((f) => ({
        url: `${base}/match/${f.id}`,
        lastModified: safeDate(f.date, now),
        changeFrequency: "hourly",
        priority: 0.5,
      }));
  } catch (err) {
    console.error("[sitemap] match URLs unavailable, serving static routes only:", err);
  }

  return [...staticRoutes, ...leagueRoutes, ...matchRoutes];
}
