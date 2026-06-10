# Maintenance guide

Common edits, each isolated to config/content — no component changes needed.
After any change: `npm run lint && npm run build` (and `npm run format`).

## Add or remove a league

Edit **`src/config/leagues.ts`** → the `LEAGUES` array. Add an entry with the
**API-Football league id** and a stable URL slug:

```ts
{ id: 88, slug: "eredivisie", name: "Eredivisie", country: "Netherlands", code: "ERE" },
```

That's it — it automatically appears in the standings tabs, gets a prerendered
`/league/<slug>` page, and is included in the sitemap. Find league ids in the
API-Football dashboard (`/leagues` endpoint). Keep slugs stable (they're indexed
URLs). To enable transfers for that league's clubs, add teams in
**`src/config/teams.ts`** (`FEATURED_TEAMS`, with `leagueSlug` matching the slug).

## Add or remove an RSS news feed

Edit **`src/config/feeds.ts`** → the `RSS_FEEDS` array:

```ts
{ name: "Sky Sports", url: "https://www.skysports.com/rss/12040" },
```

`name` is the visible "Source:" attribution. Use reputable public feeds. A broken
or slow feed is skipped automatically (per-feed timeout + `Promise.allSettled`),
so it can't break the page. New items are deduped by URL and sorted by recency;
nothing else to do.

## Change refresh / cache intervals

Edit **`src/config/refresh.ts`**:

- `REVALIDATE.*` — seconds each data type is cached server-side (the lever that
  controls upstream API usage). The header comment has the daily-quota math —
  update it if you change values.
- `CLIENT_POLL.liveScores` — how often the browser polls our cached live route
  (does **not** add upstream calls).

Lower values = fresher data + more API calls; raise them if you approach the
100/day limit (live TTL is the biggest lever). On a paid API plan, lower them
freely (see ARCHITECTURE.md → "Upgrading to a paid API tier").

## Rotate the API key

1. Generate a new key in the **api-sports.io dashboard** and revoke the old one.
2. **Vercel → Project → Settings → Environment Variables** → edit
   `API_FOOTBALL_KEY` (Production + Preview) with the new value.
3. **Redeploy** (Deployments → ⋯ → Redeploy) so running functions pick it up.
   The key is read at runtime and is server-only, so it never lived in a bundle.
4. Locally, update `API_FOOTBALL_KEY` in **`.env.local`** (never `.env.example`).

> ⚠️ If a key was ever committed (e.g. pasted into a tracked file) or pushed to
> GitHub, treat it as compromised: rotate it immediately per the steps above.

## Other knobs

- **Season**: `NEXT_PUBLIC_DEFAULT_SEASON` (env). Free API tier = 2021–2023.
- **Ads**: `NEXT_PUBLIC_ADSENSE_*` env vars; placements live in `src/config/ads.ts`.
- **Site identity / nav / socials**: `src/config/site.ts`.
- **Original match writing**: add entries to `src/content/match-notes.ts`.
- **Analytics**: enable Web Analytics in the Vercel dashboard (the `<Analytics/>`
  component is already mounted in the layout).
