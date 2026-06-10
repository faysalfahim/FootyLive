/**
 * sitemap.xml (App Router). Covers static routes + dynamic league and match
 * URLs. Regenerated hourly (revalidate) so newly-listed matches appear and
 * `lastModified` stays fresh without us calling the football API any extra —
 * the fixture fetch below is the same cached read the pages use.
 *
 * Note: news cards link OUT to publishers, so the only news URL we own is the
 * /news listing (we never put third-party URLs in our own sitemap).
 */

import type { MetadataRoute } from "next";
import { getSiteUrl, LEAGUES } from "@/config";
import { getFixturesByDate } from "@/lib/api";
import { todayISO } from "@/lib/utils";

export const revalidate = 3600; // 1 hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${base}/scores`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/standings`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/transfers`, lastModified: now, changeFrequency: "daily", priority: 0.6 },
    { url: `${base}/news`, lastModified: now, changeFrequency: "hourly", priority: 0.7 },
  ];

  const leagueRoutes: MetadataRoute.Sitemap = LEAGUES.map((l) => ({
    url: `${base}/league/${l.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // Today's fixtures → match URLs. Resilient: a data-layer failure just omits them.
  let matchRoutes: MetadataRoute.Sitemap = [];
  try {
    const fixtures = await getFixturesByDate(todayISO());
    matchRoutes = fixtures.map((f) => ({
      url: `${base}/match/${f.id}`,
      lastModified: new Date(f.date),
      changeFrequency: "hourly",
      priority: 0.5,
    }));
  } catch {
    // Leave matchRoutes empty; the rest of the sitemap is unaffected.
  }

  return [...staticRoutes, ...leagueRoutes, ...matchRoutes];
}
