/**
 * Loading UI for /transfers — header + filter chips + transfer rows skeleton,
 * matched to the real layout to avoid shift.
 */

import { Container } from "@/components/Container";
import { PageHeaderSkeleton } from "@/components/PageHeaderSkeleton";

export default function Loading() {
  return (
    <Container className="py-10">
      <PageHeaderSkeleton />
      <div className="mt-4 flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-8 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700"
          />
        ))}
      </div>
      <div className="mt-6 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
          >
            <div className="space-y-2">
              <div className="h-4 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-3 w-56 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            </div>
            <div className="h-6 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
          </div>
        ))}
      </div>
    </Container>
  );
}
