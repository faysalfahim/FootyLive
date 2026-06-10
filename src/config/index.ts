/**
 * App-wide constants and environment-aware helpers.
 *
 * Re-exports the site + league config so call sites can import everything
 * from `@/config`. Also defines cache/refresh intervals used by the data layer
 * and any client-side polling we add later.
 */

export { siteConfig, type SiteConfig } from "./site";
export { LEAGUES, getLeagueBySlug, getLeagueById, type League } from "./leagues";
export { FEATURED_TEAMS, getFeaturedTeamById, teamsForLeague, type FeaturedTeam } from "./teams";
export { adsenseClientId, adSlots, AD_FORMATS, isAdsConfigured, type AdFormat } from "./ads";

// Cache TTLs + tags for the API-Football data layer live in ./refresh, which
// also documents the daily-quota math that justifies each value.
export { REVALIDATE, CACHE_TAGS, CLIENT_POLL, type RevalidateKey, type CacheTag } from "./refresh";

import { siteConfig } from "./site";

/**
 * Season (start year) requested for standings.
 *
 * IMPORTANT: API-Football's FREE plan only serves seasons 2021–2023. So we
 * default to 2023 to guarantee real data on the free tier. On a paid plan,
 * bump this to the live season (e.g. 2025 for the 2025/26 campaign).
 */
export const DEFAULT_SEASON = Number(process.env.NEXT_PUBLIC_DEFAULT_SEASON ?? 2023);

/**
 * Canonical site URL resolved at runtime/build time.
 *
 * Prefers `NEXT_PUBLIC_SITE_URL`, then the Vercel-provided deployment URL, and
 * finally localhost for local dev. Use this (not `siteConfig.url` directly)
 * wherever an absolute URL is required — canonical links, OG images, sitemap.
 */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  const vercelUrl = process.env.NEXT_PUBLIC_VERCEL_URL ?? process.env.VERCEL_URL;
  if (vercelUrl) return `https://${vercelUrl}`;

  if (process.env.NODE_ENV === "production") return siteConfig.url;

  return "http://localhost:3000";
}
