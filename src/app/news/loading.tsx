/**
 * Loading UI for /news — a card grid skeleton matching NewsCard dimensions so
 * headlines stream in without layout shift while feeds are fetched/aggregated.
 */

import { Container } from "@/components/Container";
import { PageHeaderSkeleton } from "@/components/PageHeaderSkeleton";

export default function Loading() {
  return (
    <Container className="py-10">
      <PageHeaderSkeleton />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            <div className="mt-3 space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            </div>
            <div className="mt-4 flex justify-between">
              <div className="h-3 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-3 w-12 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
