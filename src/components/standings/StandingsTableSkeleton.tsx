/**
 * Skeleton matched to StandingsTable so the streamed table swaps in with no
 * layout shift. Used as the <Suspense> fallback on the standings pages.
 */

export function StandingsTableSkeleton({ rows = 12 }: { rows?: number }) {
  return (
    <div className="mt-6">
      <div className="mb-3 h-4 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      <div className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 border-b border-zinc-100 px-3 py-3 last:border-b-0 dark:border-zinc-800/80"
          >
            <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            <div className="h-5 w-5 shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
            <div className="h-4 flex-1 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            <div className="h-4 w-8 shrink-0 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          </div>
        ))}
      </div>
    </div>
  );
}
