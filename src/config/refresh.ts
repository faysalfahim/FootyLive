/**
 * Per-endpoint cache TTLs (in **seconds**) for the API-Football data layer.
 *
 * These are the single source of truth for how long the Next.js Data Cache
 * holds each endpoint's response before the next (single, shared) vendor call.
 *
 * ──────────────────────────────────────────────────────────────────────────
 * DAILY-QUOTA MATH — free tier = 100 requests/day
 * ──────────────────────────────────────────────────────────────────────────
 * The critical property: vendor calls are bounded by the CLOCK (the TTL), not
 * by visitor count. The Data Cache is shared across every visitor and every
 * serverless instance, so 10 users or 10,000 users trigger the SAME number of
 * upstream requests — at most one per TTL window per distinct parameter set.
 *
 * Worst-case upstream calls/day if an endpoint is queried continuously:
 *
 *   endpoint           TTL        calls/day (24h / TTL)   when it actually runs
 *   ----------------   --------   ---------------------   ---------------------
 *   live fixtures      300s/5m    86400/300   = 288*      only while matches
 *                                                          are in play
 *   fixtures-by-date   3600s/1h   86400/3600  = 24        ~1 "today" date
 *   standings          21600s/6h  86400/21600 = 4         per (league, season)
 *   transfers          43200s/12h 86400/43200 = 2         per team queried
 *
 *   * Live is the only endpoint that *could* exceed quota on its own (288 > 100)
 *     if we polled it 24/7. We don't: live is fetched only when there are live
 *     matches, and the client backs off when the live list is empty. Football
 *     realistically occupies a few hours/day, so live lands ≈ 36–72 calls/day
 *     (3–6 active hours × 12 windows/hour).
 *
 * Realistic day: ~50 live + ~24 today's-fixtures + a handful of standings/
 * transfers ≈ 80–90 calls — comfortably under 100, and IMPOSSIBLE to blow via
 * a traffic spike because the count is tied to time, not requests.
 *
 * If we ever push the ceiling, the live TTL is the lever: 600s halves the live
 * worst case to 144/day; 900s → 96/day even at 24/7.
 * ──────────────────────────────────────────────────────────────────────────
 */
export const REVALIDATE = {
  /** In-play scores. Short TTL so the scoreboard feels live; see math above. */
  liveFixtures: 300, // 5 minutes
  /** A day's fixtures/results — stable within the hour. */
  fixturesByDate: 3600, // 1 hour
  /** League tables only change after matches finish. */
  standings: 21600, // 6 hours
  /** Transfer windows move slowly. */
  transfers: 43200, // 12 hours
  /** A single fixture's detail — same cadence as live while it's in play. */
  fixtureById: 300, // 5 minutes
  /** News is aggregated from public RSS feeds (not the football API quota). */
  news: 1800, // 30 minutes
} as const;

export type RevalidateKey = keyof typeof REVALIDATE;

/**
 * Client-side poll interval (seconds) for the live scoreboard.
 *
 * This is how often the BROWSER asks OUR `/api/scores/live` route — it is NOT
 * how often we call the vendor. Our route is server-cached (liveFixtures TTL =
 * 300s), so polling faster than that simply re-serves the same shared cached
 * copy: cheap for us, fresh-feeling for users, and the upstream vendor is still
 * hit at most once per 5 minutes regardless of how many tabs are polling.
 *
 *   client poll (60s)  ──>  /api/scores/live  ──>  Data Cache (300s)  ──>  vendor
 *        every 60s              our route            shared copy          1×/5min
 */
export const CLIENT_POLL = {
  liveScores: 60, // seconds
} as const;

/**
 * Cache tags for on-demand invalidation via `revalidateTag(...)` (e.g. from a
 * future webhook or admin action). Grouped by data domain.
 */
export const CACHE_TAGS = {
  liveFixtures: "football:live-fixtures",
  fixtures: "football:fixtures",
  standings: "football:standings",
  transfers: "football:transfers",
  news: "news:rss",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
