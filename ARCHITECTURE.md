# Architecture

A football live-scores + news site on **Next.js (App Router) + TypeScript +
Tailwind**, deployed on **Vercel Hobby (free)**, fed by **API-Football
(api-sports.io) free tier = 100 requests/day** plus public **RSS** for news.

## Layered structure

```
src/
├── app/                    Routes. Server Components by default.
│   ├── api/                Internal JSON route handlers the browser polls
│   ├── (pages)             home, scores, standings, league/[slug],
│   │                       transfers, news, match/[id], privacy
│   ├── error.tsx           route error boundary   (+ global-error.tsx)
│   ├── not-found.tsx       custom 404
│   ├── */loading.tsx       streamed loading skeletons
│   ├── sitemap.ts robots.ts
├── components/             UI (ads, consent, news, scores, standings, seo, transfers)
├── config/                 site, leagues, teams, feeds, ads, refresh (TTLs)
├── content/                match-notes.ts — your editable editorial overrides
└── lib/
    ├── api/                football data layer (client.ts is server-only)
    ├── content/            match-content.ts — preview/recap generator
    ├── news/               rss.ts — feed aggregation
    └── seo/                metadata + JSON-LD builders
```

**Boundaries that matter**

- **`src/lib/api/client.ts` is `server-only`** — it holds the only `fetch` to
  api-sports and reads `API_FOOTBALL_KEY` at runtime. The key is never imported
  into a Client Component, never inlined into a bundle. (Verified by scanning the
  build output for the key string → 0 hits.)
- **The browser never calls api-sports directly.** Client code polls our own
  `/api/*` route handlers, which call the cached data functions.
- **Normalized types** (`src/lib/api/types.ts`) decouple the UI from the vendor's
  response shape — swap providers by editing the data layer only.

## Caching & quota model (the core idea)

Vercel's free tier can't be billed, and the API allows 100 req/day, so **upstream
calls must be bounded by the clock, not by traffic**. Three cache layers achieve
that:

1. **Next Data Cache** (`unstable_cache`) wraps every data function with a TTL
   from `src/config/refresh.ts`. One shared, persisted copy serves **all
   visitors and all serverless instances** → at most one upstream call per TTL
   window per distinct key.
2. **Route Handler `Cache-Control: s-maxage`** lets **Vercel's CDN** answer most
   `/api/*` requests without invoking a function. The live scoreboard is polled
   every 60 s by the browser but cached 300 s, so N pollers collapse to ~1 origin
   hit per 5-minute window.
3. **ISR** on the pages (`revalidate`) keeps HTML fresh for crawlers without
   re-fetching per request.

Current TTLs and worst-case daily upstream calls (continuous use):

| Data                             | TTL             | Calls/day cap                                              |
| -------------------------------- | --------------- | ---------------------------------------------------------- |
| Live fixtures                    | 300 s           | ~288 if polled 24/7 (realistically ≪, only during matches) |
| Fixtures by date                 | 3600 s          | ~24                                                        |
| Standings                        | 21 600 s (6 h)  | ~4 per league                                              |
| Transfers                        | 43 200 s (12 h) | ~2 per team                                                |
| News (RSS, not the football API) | 1800 s          | n/a — RSS, no quota                                        |

A traffic spike **cannot** blow the quota because counts are time-bound. Full
math lives in the header comment of `src/config/refresh.ts`.

## Upgrading to a paid API tier

A higher API-Football plan (more requests/day, live minute updates) needs **no
architectural change — only constants**:

1. In **`src/config/refresh.ts`**, lower the TTLs for fresher data, e.g.
   `liveFixtures: 60`, `fixturesByDate: 900`, `standings: 3600`. The quota-math
   comment there is the place to re-justify the new numbers against your new
   daily limit.
2. In **`src/config/refresh.ts`** (`CLIENT_POLL.liveScores`), optionally lower
   the browser poll interval to match.
3. If the paid plan covers current seasons, set **`NEXT_PUBLIC_DEFAULT_SEASON`**
   to the live season (free tier is limited to 2021–2023).

Nothing else changes: the data functions, route handlers, CDN headers and UI all
keep working — they just refresh more often.

## Rendering & performance

- **Server Components by default**; the only Client Components are the live
  scoreboard (polling), the cookie banner, and `<AdSlot>` — minimal client JS.
- `next/image` (AVIF/WebP, lazy) for crests; `next/font` (self-hosted, swap).
- Fixed-size containers for scores, crests and ad slots → **no CLS**.
- Ads load via `next/script` `afterInteractive` → never block LCP.

## SEO

Per-route metadata via `buildMetadata` (canonical, OG, Twitter); JSON-LD via a
typed `<JsonLd>` (Organization + WebSite site-wide, SportsEvent on matches,
BreadcrumbList on standings/league/match, ItemList on news); `sitemap.ts` +
`robots.ts`. Original editorial (`lib/content` + `content/match-notes.ts`) lifts
match pages above aggregated data.
