/**
 * Public-RSS news aggregator (server-only).
 *
 * Fetches the feeds configured in src/config/feeds.ts, parses them with
 * fast-xml-parser, and returns a deduplicated, recency-sorted list of
 * headline-only NewsItems. Handles both RSS 2.0 and Atom.
 *
 * COPYRIGHT-SAFE DESIGN (see also config/feeds.ts):
 *   - We extract ONLY title, a short excerpt (the feed's own summary/description,
 *     HTML-stripped and truncated), source name, publish date and the original
 *     link. We never read or store `content:encoded` / full `content` bodies.
 *   - Cards link OUT to the publisher (canonical home of the content).
 *
 * RESILIENCE: feeds are fetched with Promise.allSettled and a per-feed timeout,
 * so one slow/broken/blocked feed can never break the page — it's just skipped.
 * The whole aggregate is cached for 30 minutes (config/refresh REVALIDATE.news).
 */

import "server-only";
import { XMLParser } from "fast-xml-parser";
import { unstable_cache } from "next/cache";
import { RSS_FEEDS, type RssFeed } from "@/config/feeds";
import { REVALIDATE, CACHE_TAGS } from "@/config/refresh";
import type { NewsItem } from "./types";

const FEED_TIMEOUT_MS = 8_000;
const EXCERPT_MAX = 180;
const MAX_ITEMS = 60;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
});

/* ───────────────────────────── tiny helpers ──────────────────────────── */

function toArray<T>(value: T | T[] | undefined | null): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

/** XML nodes may parse as a string or as `{ "#text": "..." }`. */
function textOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (value && typeof value === "object" && "#text" in value) {
    return String((value as { "#text": unknown })["#text"] ?? "");
  }
  return "";
}

/** Strip tags + decode the handful of common entities, collapse whitespace, truncate. */
function toExcerpt(html: string): string {
  const text = html
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= EXCERPT_MAX) return text;
  return `${text.slice(0, EXCERPT_MAX).replace(/\s+\S*$/, "")}…`;
}

function toISODate(value: string): string | null {
  const ms = Date.parse(value);
  return Number.isNaN(ms) ? null : new Date(ms).toISOString();
}

/** Atom `<link>` may be a string, an object with @_href, or an array of them. */
function atomLink(link: unknown): string {
  for (const l of toArray(link)) {
    if (typeof l === "string") return l;
    if (l && typeof l === "object") {
      const obj = l as Record<string, unknown>;
      const rel = obj["@_rel"];
      if ((rel === undefined || rel === "alternate") && typeof obj["@_href"] === "string") {
        return obj["@_href"] as string;
      }
    }
  }
  const first = toArray(link)[0] as Record<string, unknown> | undefined;
  return typeof first?.["@_href"] === "string" ? (first["@_href"] as string) : "";
}

/* ───────────────────────────── parsing ───────────────────────────────── */

function parseFeed(xml: string, source: string): NewsItem[] {
  const data = parser.parse(xml) as Record<string, unknown>;
  const items: NewsItem[] = [];

  // RSS 2.0: rss > channel > item[]
  const channel = (data.rss as Record<string, unknown> | undefined)?.channel as
    | Record<string, unknown>
    | undefined;
  if (channel) {
    for (const item of toArray(channel.item as unknown)) {
      const it = item as Record<string, unknown>;
      const link = textOf(it.link).trim();
      const title = textOf(it.title).trim();
      const published = toISODate(textOf(it.pubDate) || textOf(it["dc:date"]));
      if (!link || !title || !published) continue;
      items.push({
        title,
        excerpt: toExcerpt(textOf(it.description)),
        source,
        link,
        publishedAt: published,
      });
    }
    return items;
  }

  // Atom: feed > entry[]
  const feed = data.feed as Record<string, unknown> | undefined;
  if (feed) {
    for (const entry of toArray(feed.entry as unknown)) {
      const en = entry as Record<string, unknown>;
      const link = atomLink(en.link).trim();
      const title = textOf(en.title).trim();
      const published = toISODate(textOf(en.published) || textOf(en.updated));
      if (!link || !title || !published) continue;
      // Use `summary` (short) only — never `content` (may be the full body).
      items.push({
        title,
        excerpt: toExcerpt(textOf(en.summary)),
        source,
        link,
        publishedAt: published,
      });
    }
  }

  return items;
}

/* ───────────────────────── fetch + aggregate ─────────────────────────── */

async function fetchFeed(feed: RssFeed): Promise<NewsItem[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FEED_TIMEOUT_MS);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
      cache: "no-store", // the unstable_cache layer below owns caching
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseFeed(xml, feed.name);
  } catch {
    return []; // a broken/slow/blocked feed must not break the page
  } finally {
    clearTimeout(timeout);
  }
}

async function aggregate(): Promise<NewsItem[]> {
  const results = await Promise.allSettled(RSS_FEEDS.map(fetchFeed));

  const all = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));

  // Deduplicate by normalized URL (strip trailing slash + query/hash noise).
  const seen = new Set<string>();
  const deduped: NewsItem[] = [];
  for (const item of all) {
    const key = item.link.replace(/[#?].*$/, "").replace(/\/$/, "");
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }

  deduped.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return deduped.slice(0, MAX_ITEMS);
}

const cachedNews = unstable_cache(aggregate, ["news", "rss"], {
  revalidate: REVALIDATE.news,
  tags: [CACHE_TAGS.news],
});

/** Aggregated, deduped, recency-sorted headlines. Never throws → [] on failure. */
export async function getNews(): Promise<NewsItem[]> {
  try {
    return await cachedNews();
  } catch {
    return [];
  }
}
