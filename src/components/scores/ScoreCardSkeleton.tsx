/**
 * Loading placeholder matched to ScoreCard's dimensions so swapping skeleton →
 * real card causes no layout shift. Used by /scores/loading.tsx and the board.
 */

import { cn } from "@/lib/utils";

function Line({ className }: { className?: string }) {
  return (
    <span className={cn("block animate-pulse rounded bg-zinc-200 dark:bg-zinc-700", className)} />
  );
}

export function ScoreCardSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="min-w-0 flex-1 space-y-2.5">
        {[0, 1].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <Line className="h-[22px] w-[22px] shrink-0 rounded-full" />
            <Line className="h-3.5 w-28 max-w-full" />
          </div>
        ))}
      </div>
      <Line className="h-3.5 w-10 shrink-0" />
    </div>
  );
}

/** A league section of skeleton cards. */
export function ScoreBoardSkeleton({
  groups = 2,
  perGroup = 3,
}: {
  groups?: number;
  perGroup?: number;
}) {
  return (
    <div className="space-y-6">
      {Array.from({ length: groups }).map((_, g) => (
        <section key={g} className="space-y-2">
          <div className="h-3.5 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="grid gap-2 sm:grid-cols-2">
            {Array.from({ length: perGroup }).map((_, c) => (
              <ScoreCardSkeleton key={c} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
