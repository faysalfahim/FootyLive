/**
 * Loading UI for /match/[id] — breadcrumb + scoreboard + facts skeleton, with
 * reserved heights so the real content swaps in without layout shift.
 */

import { Container } from "@/components/Container";

function Bar({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-zinc-200 dark:bg-zinc-700 ${className ?? ""}`} />
  );
}

export default function Loading() {
  return (
    <Container className="py-8">
      <Bar className="h-4 w-64" />
      <div className="mt-3 h-[148px] rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
        <div className="flex items-center justify-between">
          <div className="flex flex-1 flex-col items-center gap-2">
            <Bar className="h-14 w-14 rounded-full" />
            <Bar className="h-4 w-24" />
          </div>
          <Bar className="h-9 w-20" />
          <div className="flex flex-1 flex-col items-center gap-2">
            <Bar className="h-14 w-14 rounded-full" />
            <Bar className="h-4 w-24" />
          </div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Bar key={i} className="h-16" />
        ))}
      </div>
    </Container>
  );
}
