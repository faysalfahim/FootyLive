/**
 * Route-level loading UI for /scores. Shown while the server fetches the day's
 * fixtures (including on date switches). Mirrors the real layout so there's no
 * shift when content arrives.
 */

import { Container } from "@/components/Container";
import { PageHeaderSkeleton } from "@/components/PageHeaderSkeleton";
import { ScoreBoardSkeleton } from "@/components/scores/ScoreCardSkeleton";

export default function Loading() {
  return (
    <Container className="py-10">
      <PageHeaderSkeleton />
      {/* Date switcher placeholder */}
      <div className="mt-4 flex gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-12 flex-1 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800 sm:w-28 sm:flex-none"
          />
        ))}
      </div>
      <div className="mt-7">
        <ScoreBoardSkeleton />
      </div>
    </Container>
  );
}
