/**
 * Typed, single source of truth for site-wide metadata.
 *
 * Referenced everywhere we build SEO tags (root layout, per-page metadata,
 * Open Graph / Twitter cards, sitemap, robots, structured data). Keep this in
 * sync with the deployed domain — `url` must be the canonical production URL.
 */

export interface SiteConfig {
  /** Public-facing product name, used in titles and the logo wordmark. */
  name: string;
  /** Short tagline shown alongside the name where space allows. */
  tagline: string;
  /** Default meta description (~150–160 chars) used when a page omits its own. */
  description: string;
  /** Canonical production base URL, no trailing slash (e.g. https://example.com). */
  url: string;
  /** Path to the default Open Graph / social share image, relative to /public. */
  ogImage: string;
  /** Default locale advertised to crawlers and Open Graph. */
  locale: string;
  /** Social handles/links referenced in the footer and structured data. */
  social: {
    twitter: string; // handle including the leading "@"
    twitterUrl: string;
    github: string;
  };
  /** Primary navigation shown in the header and footer. */
  nav: ReadonlyArray<{ label: string; href: string }>;
}

export const siteConfig: SiteConfig = {
  name: "Footy Live",
  tagline: "Live Scores & Football News",
  description:
    "Live football scores, league standings, transfer news and match updates from the top leagues around the world — fast, accurate and always up to date.",
  // Resolve from env at build time so previews/production point at the right host;
  // falls back to localhost for local development. See src/config/index.ts for the
  // env-aware helper used by metadata.
  url: "https://footy-live.example.com",
  ogImage: "/og-default.png",
  locale: "en_US",
  social: {
    twitter: "@footylive",
    twitterUrl: "https://twitter.com/footylive",
    github: "https://github.com/footylive",
  },
  nav: [
    { label: "Scores", href: "/scores" },
    { label: "Standings", href: "/standings" },
    { label: "Transfers", href: "/transfers" },
    { label: "News", href: "/news" },
  ],
} as const;
