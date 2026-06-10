/**
 * A single news headline card. Links OUT to the publisher (this is not our
 * content — it's a syndicated headline), so:
 *   - target="_blank" + rel="noopener noreferrer nofollow" (security + we don't
 *     pass SEO equity, and we're not claiming the content as ours).
 *   - explicit "Source: <publisher>" attribution on every card.
 * Renders only headline + short excerpt + date + source — never a full body.
 */

import { formatTimeAgo } from "@/lib/utils";
import type { NewsItem } from "@/lib/news/types";

export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="relative flex h-full flex-col rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-500/60">
      <h2 className="text-base font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="after:absolute after:inset-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500"
        >
          {item.title}
        </a>
      </h2>

      {item.excerpt && (
        <p className="mt-2 line-clamp-3 text-sm text-zinc-600 dark:text-zinc-400">{item.excerpt}</p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-500">
        <span className="font-medium text-zinc-600 dark:text-zinc-400">Source: {item.source}</span>
        <time dateTime={item.publishedAt}>
          {formatTimeAgo(new Date(item.publishedAt).getTime())}
        </time>
      </div>
    </article>
  );
}
