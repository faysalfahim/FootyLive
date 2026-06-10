# Monetization

Ads are deliberately decoupled from any one network. Everything funnels through
**one component** — `src/components/ads/AdSlot.tsx` — plus the loader in
`src/components/ads/AdsScript.tsx` and the IDs in `src/config/ads.ts`. To switch
networks you edit those files only; the placements across the app don't change.

## How it works

- **`<AdSlot format slotId />`** is the only ad markup. It renders a
  **fixed-size, `overflow-hidden` container** (dimensions per `AD_FORMATS`), so an
  ad can never shift surrounding content → **zero CLS**. When AdSense isn't
  configured it renders a sized placeholder, so local dev/preview never breaks.
- **`<AdsScript />`** loads the AdSense loader with `next/script`
  `strategy="afterInteractive"`, so it runs **after hydration and never blocks
  LCP**. It renders nothing unless `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is set.
- **All IDs live in env vars** (`NEXT_PUBLIC_ADSENSE_CLIENT_ID` and one slot id
  per placement) — see `.env.example`.
- **Strict-mode safe:** `<AdSlot>` guards against double-pushing (a `pushed` ref
  - the `data-adsbygoogle-status` attribute), so React 18 StrictMode's
    double-mount doesn't push the same unit twice.

## Placements (kept light + mobile-friendly)

| Placement   | Where                                           | Format        |
| ----------- | ----------------------------------------------- | ------------- |
| Leaderboard | Below the header (all pages)                    | `leaderboard` |
| Rectangle   | Home page, between content sections             | `rectangle`   |
| In-article  | Match detail page; below the news headline grid | `in-article`  |

Most pages show **one** ad; home/match/news show **two**. No interstitials, no
sticky overlays.

## Applying for Google AdSense

1. Create an account at <https://adsense.google.com> and add your site.
2. Add the verification snippet — already handled: set
   `NEXT_PUBLIC_ADSENSE_CLIENT_ID` and the loader is injected site-wide.
3. Wait for review, then create ad units and put their slot ids in the
   `NEXT_PUBLIC_ADSENSE_SLOT_*` env vars.

### Why a brand-new auto-aggregated site is often rejected

AdSense reviewers look for **original, valuable content** and penalize sites that
are mostly **scraped/aggregated data with little unique writing**. A fresh site
that is "just scores + RSS headlines" frequently gets **"Low value content"** or
**"Scraped content"** rejections, because:

- Scores/standings/transfers are factual data also available everywhere else.
- News here is **headline + link-out only** (correctly, for copyright) — so there's
  little original text on our own pages.

### How to improve approval odds

- **Add original written content** — this is the biggest lever. Phase 8
  (match previews/recaps) adds genuine editorial: pre-match analysis, result
  write-ups, league summaries. That unique text is what reviewers want.
- **Ship a Privacy Policy** (`/privacy`) and a **cookie-consent banner** — both
  are implemented here and are effectively required.
- Have enough pages, clear navigation, an About/Contact, and steady traffic
  before applying.
- Apply once the site looks like a real publication, not a data dump.

## Alternative networks (same `<AdSlot>` abstraction)

Because markup is centralized, swapping is a localized change:

- **Ezoic** — lower entry bar than AdSense; integrates via their script/Cloud or
  a site tag. Replace `AdsScript` with Ezoic's loader and have `AdSlot` render
  Ezoic placeholder `<div id="ezoic-pub-ad-placeholder-N">` (map `format` → their
  placeholder ids in `config/ads.ts`).
- **Media.net** — Yahoo/Bing contextual network. Replace the loader and have
  `AdSlot` render their `_mNHandle.queue.push(...)` unit. Keep the same
  reserved-size wrapper to preserve zero-CLS.

In all cases: keep the fixed-size wrapper, keep IDs in env, and don't load the
network script before `afterInteractive`.

## Consent / GDPR

A lightweight banner (`CookieConsent`) stores the choice; until the user
**accepts**, `<AdSlot>` requests **non-personalized ads**
(`requestNonPersonalizedAds = 1`). For full GDPR/TCF compliance with personalized
ads, add a Google-certified **CMP / Consent Mode v2** on top of this baseline.
