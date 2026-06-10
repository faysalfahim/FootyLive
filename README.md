# Footy Live

SEO-optimized football **live-scores & news** website.
Built with **Next.js (App Router) + TypeScript + Tailwind CSS**, deployed on Vercel's free Hobby tier.

> **Status: Phase 1 — scaffold only.** The structure, routing, layout, config and
> data-access boundary are in place. No live API integration or features yet.

---

## Getting started

Requirements: **Node.js 18.18+** (Node 20+ recommended) and npm.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local      # then fill in values (see below)

# 3. Run the dev server
npm run dev
```

Open **http://localhost:3000**.

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```

### Environment variables

All variables are documented in [`.env.example`](./.env.example). In short:

| Variable                | Scope  | Purpose                                                    |
| ----------------------- | ------ | ---------------------------------------------------------- |
| `FOOTBALL_API_KEY`      | server | Auth token for the upstream football data provider.        |
| `FOOTBALL_API_BASE_URL` | server | Provider REST base URL (no trailing slash).                |
| `NEXT_PUBLIC_SITE_URL`  | public | Canonical site URL for SEO/OG/sitemap (defaults to local). |

Local dev works without the API keys — the data layer is stubbed in Phase 1.

---

## Architecture

The project enforces a clean boundary between **UI**, **configuration**, and the
**data-access layer** so we can integrate (or swap) the football provider later
without touching components.

```
src/
├── app/                      # Routes (App Router). Each page is a thin shell.
│   ├── layout.tsx            # HTML shell, fonts, default SEO metadata, header/footer
│   ├── page.tsx              # Home
│   ├── not-found.tsx         # Global 404
│   ├── scores/               # /scores       — live & recent scores
│   ├── standings/            # /standings     — league table index
│   ├── transfers/            # /transfers     — transfer news
│   ├── news/                 # /news          — editorial feed
│   ├── match/[id]/           # /match/:id     — single match detail (dynamic)
│   └── league/[slug]/        # /league/:slug  — competition hub (dynamic, prerendered)
│
├── components/               # Reusable UI (server unless they need interactivity)
│   ├── Header.tsx            # Responsive, accessible nav ("use client")
│   ├── Footer.tsx            # Footer with nav echo + socials
│   ├── Container.tsx         # Max-width + padding layout primitive
│   ├── PageHeader.tsx        # Consistent per-page <h1> block
│   └── Placeholder.tsx       # Phase-1 "coming soon" panel
│
├── config/                   # Typed constants — the single source of truth
│   ├── site.ts               # Site name, description, base URL, socials, OG image, nav
│   ├── leagues.ts            # League catalogue (ids, slugs) + lookup helpers
│   └── index.ts              # Re-exports + REFRESH_INTERVALS + getSiteUrl()
│
└── lib/                      # Non-UI logic
    ├── types.ts              # Normalized domain types the UI consumes
    ├── utils.ts              # Small helpers (cn, date formatting, slugify)
    ├── cache.ts              # Cache tags + revalidate policy helpers
    └── api/                  # Football data-access layer
        ├── client.ts         # Low-level HTTP client (the only place that calls fetch)
        └── index.ts          # Public, typed data functions (stubbed in Phase 1)
```

### Key principles

- **Config-driven.** Navigation, league list and all SEO metadata live in
  `src/config`. The header, footer and metadata read from there so they never
  drift out of sync.
- **One data boundary.** Components import only from `@/lib/api`. That module
  maps the provider's raw responses into our normalized `@/lib/types`. The raw
  `fetch` + auth lives solely in `lib/api/client.ts`, so swapping providers is a
  localized change.
- **Caching is centralized.** `REFRESH_INTERVALS` (in `config`) and the
  `cachePolicy` helper (in `lib/cache.ts`) express revalidation windows and
  cache tags consistently — tuned to stay within Vercel Hobby limits.
- **SEO first.** `layout.tsx` sets `metadataBase`, a title template and default
  Open Graph / Twitter cards; every route exports its own `metadata` (or
  `generateMetadata`) to override title/description. Absolute URLs resolve via
  `getSiteUrl()`.
- **Accessible & mobile-first.** Semantic `header`/`nav`/`main`/`footer`,
  `aria-current` on active links, a keyboard-operable mobile menu, and a clean
  neutral (zinc) theme with a single emerald accent.

### Path alias

`@/*` maps to `src/*` (see `tsconfig.json`), so imports read
`@/components/Header`, `@/config`, `@/lib/api`, etc.

---

## Roadmap (next phases)

1. Integrate the football data provider in `lib/api` (implement the stubbed
   functions + response mappers).
2. Build out feature UI: live scoreboard, standings tables, transfer & news cards.
3. Add `sitemap.ts`, `robots.ts` and JSON-LD structured data for richer SEO.
4. Client-side polling for live matches using `REFRESH_INTERVALS`.

## Deploy

Deploys to **Vercel**. Set the environment variables from `.env.example` in the
Vercel project settings, then connect the repo — `npm run build` is the build
command.
