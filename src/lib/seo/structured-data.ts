/**
 * Typed builders for the JSON-LD we emit. Each returns a schema.org node
 * *without* `@context` — the <JsonLd> component adds context and wraps multiple
 * nodes in an `@graph`.
 *
 * `prune()` recursively strips null/undefined/""/empty arrays/empty objects so
 * we never output empty or invalid fields (e.g. a `location` with no name).
 */

import { siteConfig } from "@/config";
import type { Fixture } from "@/lib/api";
import type { NewsItem } from "@/lib/news/types";

export type JsonLdNode = Record<string, unknown>;

export function prune<T>(value: T): T {
  if (Array.isArray(value)) {
    const arr = value.map((v) => prune(v)).filter((v) => !isEmpty(v));
    return arr as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const pv = prune(v);
      if (!isEmpty(pv)) out[k] = pv;
    }
    return out as T;
  }
  return value;
}

function isEmpty(v: unknown): boolean {
  if (v === null || v === undefined) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "object") return Object.keys(v as object).length === 0;
  return false; // keep 0 and false
}

/* ───────────────────────────── site-wide ─────────────────────────────── */

export function organizationSchema(siteUrl: string): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: siteConfig.name,
    url: siteUrl,
    logo: `${siteUrl}${siteConfig.ogImage}`,
    sameAs: [siteConfig.social.twitterUrl, siteConfig.social.github],
  };
}

/**
 * WebSite node. Pass `searchPath` (e.g. "/search") to advertise a Sitelinks
 * Searchbox via SearchAction — only do this once a working search route exists,
 * otherwise leave it off (we don't ship a SearchAction that points at a 404).
 */
export function websiteSchema(siteUrl: string, searchPath?: string): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: siteConfig.name,
    url: siteUrl,
    description: siteConfig.description,
    publisher: { "@id": `${siteUrl}/#organization` },
    potentialAction: searchPath
      ? {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteUrl}${searchPath}?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        }
      : undefined,
  };
}

/* ───────────────────────────── breadcrumbs ───────────────────────────── */

export function breadcrumbSchema(items: { name: string; url: string }[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/* ──────────────────────────── match (SportsEvent) ─────────────────────── */

/** schema.org eventStatus, only when we can map it cleanly. */
function eventStatus(short: string): string | undefined {
  if (short === "PST") return "https://schema.org/EventPostponed";
  if (short === "CANC" || short === "ABD") return "https://schema.org/EventCancelled";
  if (short === "TBD" || short === "NS") return "https://schema.org/EventScheduled";
  return undefined;
}

export function sportsEventSchema(fixture: Fixture, pageUrl: string): JsonLdNode {
  const venueName = fixture.venue?.name ?? null;
  return {
    "@type": "SportsEvent",
    name: `${fixture.home.name} vs ${fixture.away.name}`,
    url: pageUrl,
    sport: "Association Football",
    startDate: fixture.date,
    eventStatus: eventStatus(fixture.status.short),
    location: venueName
      ? { "@type": "Place", name: venueName, address: fixture.venue?.city ?? undefined }
      : undefined,
    homeTeam: {
      "@type": "SportsTeam",
      name: fixture.home.name,
      logo: fixture.home.logo ?? undefined,
    },
    awayTeam: {
      "@type": "SportsTeam",
      name: fixture.away.name,
      logo: fixture.away.logo ?? undefined,
    },
    superEvent: { "@type": "SportsOrganization", name: fixture.league.name },
  };
}

/* ───────────────────────────── news (ItemList) ───────────────────────── */

export function newsItemListSchema(items: NewsItem[], pageUrl: string): JsonLdNode {
  return {
    "@type": "ItemList",
    name: "Football headlines",
    url: pageUrl,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "NewsArticle",
        headline: it.title,
        url: it.link,
        datePublished: it.publishedAt,
        description: it.excerpt || undefined,
        publisher: it.source ? { "@type": "Organization", name: it.source } : undefined,
      },
    })),
  };
}
