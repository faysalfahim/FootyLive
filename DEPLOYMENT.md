# Deployment (Vercel Hobby, free)

This app is built to run **entirely within Vercel's free Hobby tier** and the
**football API's free 100 requests/day** limit. Nothing here requires a paid plan.

---

## 1. Environment variables

Set these in **Vercel → Project → Settings → Environment Variables**. The local
template is `.env.example` (committed); copy it to `.env.local` for local dev.

| Variable                               | Required?               | Exposed to browser?    | Set for             | Example / notes                                                                            |
| -------------------------------------- | ----------------------- | ---------------------- | ------------------- | ------------------------------------------------------------------------------------------ |
| `API_FOOTBALL_KEY`                     | **Yes** (for live data) | **No — server secret** | Production, Preview | Your api-sports.io key. Read only in `src/lib/api/client.ts` (`server-only`).              |
| `API_FOOTBALL_BASE_URL`                | No (has default)        | No                     | Production, Preview | Defaults to `https://v3.football.api-sports.io`.                                           |
| `NEXT_PUBLIC_SITE_URL`                 | **Yes** (SEO)           | Yes                    | Production          | `https://your-domain.vercel.app` — canonical URLs, OG, sitemap, robots. No trailing slash. |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID`        | No (ads off if unset)   | Yes                    | Production          | `ca-pub-XXXXXXXXXXXXXXXX`. If unset, ad slots render placeholders.                         |
| `NEXT_PUBLIC_ADSENSE_SLOT_LEADERBOARD` | No                      | Yes                    | Production          | Numeric ad-unit id.                                                                        |
| `NEXT_PUBLIC_ADSENSE_SLOT_RECTANGLE`   | No                      | Yes                    | Production          | Numeric ad-unit id.                                                                        |
| `NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE`  | No                      | Yes                    | Production          | Numeric ad-unit id.                                                                        |
| `NEXT_PUBLIC_DEFAULT_SEASON`           | No (default `2023`)     | Yes                    | All                 | Free API plan only serves seasons **2021–2023**; keep `2023` on free tier.                 |

**Two gotchas:**

- `NEXT_PUBLIC_*` values are **inlined at build time** → changing one requires a
  **redeploy** to take effect.
- `API_FOOTBALL_KEY` is read at **runtime** (never inlined), so it is **never in
  any client or server bundle** — verified by scanning the build output. Treat it
  as a secret; only ever set it server-side.
- If you skip `NEXT_PUBLIC_SITE_URL` on **Preview** deploys, the app falls back to
  the Vercel-provided URL automatically — fine for previews.

---

## 2. Deploy step by step

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Football live scores app"
   git branch -M main
   git remote add origin git@github.com:<you>/<repo>.git
   git push -u origin main
   ```

   (`.env.local` is gitignored; `.env.example` is committed.)

2. **Import to Vercel** — <https://vercel.com/new> → pick the repo. Vercel detects
   **Next.js** and fills in Build Command (`next build`) and Output automatically.
   Leave defaults.

3. **Add environment variables** — in the import screen (or Settings → Environment
   Variables after), add the variables from the table above. Select the right
   **Environments** (Production / Preview) for each. Add `API_FOOTBALL_KEY` to
   Production + Preview.

4. **Deploy** — click **Deploy**. First build takes ~1–2 min.

5. **Set the real site URL** — once you know the domain (the `*.vercel.app` URL or
   a custom domain), set `NEXT_PUBLIC_SITE_URL` to it and **redeploy** (so
   canonicals/sitemap use the final URL). Add a custom domain under Settings →
   Domains if you have one (free on Hobby).

---

## 3. Hobby-tier constraints & how we stay inside them

Hobby is free and **cannot be billed** — there's no payment method, so you never
get a surprise invoice. Instead you hit **hard limits** if you exceed them. The
relevant ones and how our design avoids them:

| Limit (Hobby)                                  | Risk here                   | Mitigation in the app                                                                                                                                                                                                                                                 |
| ---------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Football API: 100 req/day**                  | The real ceiling            | All reads cached in the shared Next Data Cache (`unstable_cache`): live 5 min, fixtures 1 h, standings 6 h, transfers 12 h, news 30 min. Vendor calls are bounded by the **clock, not visitors** — a traffic spike can't blow the quota. See `src/config/refresh.ts`. |
| **Serverless function invocations / duration** | Dynamic routes + `/api/*`   | API responses also send `s-maxage` so **Vercel's CDN serves most requests without invoking a function**. The live endpoint is polled every 60 s by clients but CDN-cached 5 min, so N pollers ≈ 1 origin hit per window. ISR is lazy (no scheduled functions/cron).   |
| **Bandwidth: 100 GB/mo**                       | Images/JS                   | Server Components keep JS small; `next/image` serves AVIF/WebP; static assets are `immutable` cached (`vercel.json`).                                                                                                                                                 |
| **Image Optimization (limited)**               | `next/image` on team crests | ⚠️ **Flag:** the unique crest set is small and highly repeated, so this stays low — but if a high-traffic spike pushes optimization counts up, set `images.unoptimized = true` in `next.config.ts` (crests are already tiny PNGs) to remove the dependency entirely.  |

**Commercial use:** Hobby is for non-commercial/personal use. Running ads on a
**hobby/portfolio** project is fine; if this becomes a real business, move to Pro.

**Nothing here uses a paid feature** — no Vercel KV/Postgres/Cron/Edge Config, no
background jobs. The only external dependency with a quota is the football API,
which the cache keeps well under 100/day.

---

## 4. Post-deploy checklist

- [ ] **Site loads** over HTTPS at `NEXT_PUBLIC_SITE_URL`; header/nav/footer render.
- [ ] **Security headers** present: `curl -sI https://<domain> | grep -iE "x-content-type|referrer-policy|strict-transport|x-frame"`.
- [ ] **robots.txt**: visit `/robots.txt` → allows `/`, disallows `/api/`, lists the sitemap with the **production** host.
- [ ] **sitemap.xml**: visit `/sitemap.xml` → URLs use the production host; includes `/`, sections, `/league/*`, and today's `/match/*`.
- [ ] **Google Search Console**: add the property → verify → **Sitemaps** → submit `https://<domain>/sitemap.xml`. Use **URL Inspection** on the home + a match page; confirm canonical = your URL.
- [ ] **Rich Results Test** (search.google.com/test/rich-results): a match URL shows **SportsEvent**; a league/standings URL shows **BreadcrumbList**; `/news` validates **ItemList/NewsArticle** (validator.schema.org).
- [ ] **PageSpeed Insights** (mobile) on `/` and `/scores`: SEO ≈ 100, **CLS < 0.1**, good LCP. Confirm images are AVIF/WebP via `/_next/image`.
- [ ] **Live polling on mobile**: open `/scores` on a phone, confirm scores refresh (~60 s) and **polling pauses when you background the tab**; the network tab shows hits to **our** `/api/scores/live`, never api-sports.
- [ ] **No secret leak**: DevTools → Sources/Network → search bundles for your `API_FOOTBALL_KEY` → **0 results** (already verified at build time).
- [ ] **Ads / placeholder**: with AdSense env set, `<ins class="adsbygoogle">` renders and the loader is `afterInteractive`; without it, the sized **placeholder** shows and **no** `googlesyndication` script loads. Either way, **no layout shift** when the ad area fills.
- [ ] **Cookie consent**: banner appears on first visit, hides after Accept/Reject, and `/privacy` is reachable from the footer.
- [ ] **Quota sanity** (after a day): api-sports dashboard shows daily usage well under 100.

> Reminder: don't apply to AdSense until there's original written content
> (Phase 8 previews/recaps) — see `monetization.md`.
