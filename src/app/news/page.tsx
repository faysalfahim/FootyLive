/**
 * /news — aggregated football headlines from public RSS feeds.
 *
 * COPYRIGHT-SAFE: every card is a headline + short excerpt + attribution that
 * links OUT to the publisher (the canonical home of the story). We never host
 * full article bodies. See src/lib/news/rss.ts and src/config/feeds.ts.
 *
 * Aggregation is cached 30 minutes and resilient — a broken feed is skipped,
 * never crashing the page.
 */

import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { NewsCard } from "@/components/news/NewsCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { newsItemListSchema } from "@/lib/seo/structured-data";
import { getNews } from "@/lib/news/rss";
import { buildMetadata } from "@/lib/seo/metadata";
import { getSiteUrl, adSlots } from "@/config";
import { AdSlot } from "@/components/ads/AdSlot";

export const metadata: Metadata = buildMetadata({
  title: "Football News",
  description:
    "Latest football headlines aggregated from trusted public sources. Tap any story to read it in full on the original publisher's site.",
  path: "/news",
});

export default async function NewsPage() {
  const items = await getNews();

  return (
    <Container className="py-10">
      <PageHeader
        title="Football News"
        description="Headlines from trusted sources — tap a story to read it on the original site."
      />

      {items.length > 0 ? (
        <>
          <JsonLd schema={newsItemListSchema(items, `${getSiteUrl()}/news`)} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <NewsCard key={item.link} item={item} />
            ))}
          </div>
          {/* In-article unit below the headline grid. */}
          <AdSlot format="in-article" slotId={adSlots.inArticle} />
        </>
      ) : (
        <div
          role="status"
          className="mt-8 rounded-lg border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700"
        >
          <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
            No headlines right now
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
            News sources are temporarily unavailable. Please check back soon.
          </p>
        </div>
      )}

      <p className="mt-8 text-xs text-zinc-400 dark:text-zinc-600">
        Headlines are aggregated from public RSS feeds and link to the original publishers, who
        retain all rights to their content.
      </p>
    </Container>
  );
}
