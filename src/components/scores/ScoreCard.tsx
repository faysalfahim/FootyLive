/**
 * A single fixture as a tappable card linking to /match/[id].
 *
 * Layout: two team rows (home/away) with crest + name + goals, and a status
 * badge on the right. Fixed-width crest and score columns mean the card never
 * shifts as logos load or scores change (no CLS). Mobile-first and keyboard
 * accessible (it's a real <a>).
 */

import Link from "next/link";
import { cn } from "@/lib/utils";
import { getStatusKind, isFinishedKind, isLiveKind } from "@/lib/match-status";
import type { Fixture, FixtureTeam } from "@/lib/api";
import { Crest } from "./Crest";
import { StatusBadge } from "./StatusBadge";

function TeamRow({
  team,
  showGoals,
  dim,
}: {
  team: FixtureTeam;
  showGoals: boolean;
  dim: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <Crest src={team.logo} size={22} alt={`${team.name} crest`} />
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-sm",
          // Winner stays full-strength; loser dims. Reserves no extra space.
          team.winner
            ? "font-semibold text-zinc-900 dark:text-zinc-50"
            : "text-zinc-700 dark:text-zinc-300",
          dim && !team.winner && "text-zinc-400 dark:text-zinc-500",
        )}
      >
        {team.name}
      </span>
      <span
        className={cn(
          "w-5 shrink-0 text-right text-sm tabular-nums",
          team.winner
            ? "font-bold text-zinc-900 dark:text-zinc-50"
            : "font-medium text-zinc-700 dark:text-zinc-300",
        )}
      >
        {showGoals ? (team.goals ?? 0) : "–"}
      </span>
    </div>
  );
}

export function ScoreCard({ fixture, className }: { fixture: Fixture; className?: string }) {
  const kind = getStatusKind(fixture.status.short);
  const hasScore = isLiveKind(kind) || isFinishedKind(kind);
  // After full time, dim the side that didn't win to draw the eye to the result.
  const dimLoser = isFinishedKind(kind);

  const label = `${fixture.home.name} versus ${fixture.away.name}, ${fixture.status.long}`;

  return (
    <Link
      href={`/match/${fixture.id}`}
      aria-label={label}
      className={cn(
        "flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 transition-colors hover:border-emerald-400 hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/60",
        className,
      )}
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <TeamRow team={fixture.home} showGoals={hasScore} dim={dimLoser} />
        <TeamRow team={fixture.away} showGoals={hasScore} dim={dimLoser} />
      </div>

      <div className="shrink-0 border-l border-zinc-100 pl-3 dark:border-zinc-800">
        <StatusBadge status={fixture.status} kickoff={fixture.date} />
      </div>
    </Link>
  );
}
