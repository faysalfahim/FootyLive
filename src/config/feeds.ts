/**
 * Public football RSS feeds aggregated on the /news page.
 *
 * COPYRIGHT-SAFE BY DESIGN: RSS feeds are published by these outlets precisely
 * to be syndicated as *headlines + short summaries that link back to the
 * source*. We store and render ONLY: title, a short excerpt, the publisher
 * name, the publish date, and the original link. We never copy, store, or
 * display full article bodies, and every card links out to the publisher (the
 * canonical home of the content). See src/lib/news/rss.ts.
 *
 * Edit this list freely — add/remove reputable official or league feeds. Each
 * `name` is shown as the "Source: …" attribution on every card.
 */

export interface RssFeed {
  /** Publisher name shown as attribution. */
  name: string;
  /** Public RSS/Atom feed URL. */
  url: string;
}

export const RSS_FEEDS: readonly RssFeed[] = [
  { name: "BBC Sport", url: "https://feeds.bbci.co.uk/sport/football/rss.xml" },
  { name: "The Guardian", url: "https://www.theguardian.com/football/rss" },
  { name: "Sky Sports", url: "https://www.skysports.com/rss/12040" },
  { name: "ESPN", url: "https://www.espn.com/espn/rss/soccer/news" },
] as const;
