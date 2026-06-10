/**
 * Compact match-status badge shown on the right of a ScoreCard.
 *
 *   live      → minute with a pulsing dot (e.g. ● 67')
 *   halftime  → "HT"
 *   finished  → "FT"
 *   scheduled → kickoff time (e.g. "19:00")
 *   other     → the short code (PST, CANC, …)
 *
 * Fixed min-width so the score column to its left never reflows as the badge
 * text changes length.
 */

import { cn, formatKickoffTime } from "@/lib/utils";
import { getStatusKind } from "@/lib/match-status";
import type { FixtureStatus } from "@/lib/api";
import { LivePulse } from "./LivePulse";

export function StatusBadge({
  status,
  kickoff,
  className,
}: {
  status: FixtureStatus;
  /** ISO kickoff time, used to render the time for scheduled matches. */
  kickoff: string;
  className?: string;
}) {
  const kind = getStatusKind(status.short);
  const base =
    "inline-flex min-w-[3.25rem] items-center justify-end gap-1 text-right text-xs font-semibold tabular-nums";

  if (kind === "live") {
    const minute = status.elapsed != null ? `${status.elapsed}'` : status.short;
    return (
      <span className={cn(base, "text-red-600 dark:text-red-500", className)}>
        <LivePulse label="" />
        {minute}
      </span>
    );
  }

  if (kind === "halftime") {
    return <span className={cn(base, "text-red-600 dark:text-red-500", className)}>HT</span>;
  }

  if (kind === "finished") {
    return <span className={cn(base, "text-zinc-500 dark:text-zinc-400", className)}>FT</span>;
  }

  if (kind === "scheduled") {
    return (
      <span className={cn(base, "text-zinc-600 dark:text-zinc-300", className)}>
        <time dateTime={kickoff}>{formatKickoffTime(kickoff)}</time>
      </span>
    );
  }

  return (
    <span className={cn(base, "text-amber-600 dark:text-amber-500", className)}>
      {status.short}
    </span>
  );
}
