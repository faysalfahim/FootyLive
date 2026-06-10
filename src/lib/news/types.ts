/**
 * Shape of an aggregated news headline.
 *
 * COPYRIGHT-SAFE: we deliberately keep ONLY a headline, a short excerpt, the
 * publisher attribution, the publish date and the original link. There is no
 * field for — and we never store — the full article body. The card links out
 * to the publisher, which remains the canonical home of the content.
 */
export interface NewsItem {
  /** Headline. */
  title: string;
  /** Short plain-text summary from the feed (never the full body). */
  excerpt: string;
  /** Publisher name, shown as "Source: …" attribution. */
  source: string;
  /** Original article URL on the publisher's site (the link-out target). */
  link: string;
  /** ISO 8601 publish timestamp, used for recency sorting. */
  publishedAt: string;
}
