/**
 * Large match header for the /match/[id] page: crests, names, the scoreline (or
 * "vs" before kickoff) and a status line. Fixed crest sizes + tabular score
 * digits keep it shift-free. Server Component (no interactivity here).
 */

import { cn, formatKickoffTime } from "@/lib/utils";
import { getStatusKind, isFinishedKind, isLiveKind } from "@/lib/match-status";
import type { Fixture } from "@/lib/api";
import { Crest } from "./Crest";
import { LivePulse } from "./LivePulse";

function StatusLine({ fixture }: { fixture: Fixture }) {
  const kind = getStatusKind(fixture.status.short);

  if (isLiveKind(kind)) {
    const minute =
      kind === "halftime"
        ? "Half Time"
        : fixture.status.elapsed != null
          ? `${fixture.status.elapsed}'`
          : fixture.status.long;
    return (
      <span className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 dark:text-red-500">
        <LivePulse label="" />
        {minute}
      </span>
    );
  }
  if (isFinishedKind(kind)) {
    return (
      <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Full Time</span>
    );
  }
  if (kind === "scheduled") {
    return (
      <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
        Kicks off <time dateTime={fixture.date}>{formatKickoffTime(fixture.date)}</time>
      </span>
    );
  }
  return (
    <span className="text-sm font-medium text-amber-600 dark:text-amber-500">
      {fixture.status.long}
    </span>
  );
}

function TeamColumn({
  name,
  logo,
  winner,
}: {
  name: string;
  logo: string | null;
  winner: boolean | null;
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2 text-center">
      <Crest src={logo} size={56} alt={`${name} crest`} />
      <span
        className={cn(
          "text-sm font-medium sm:text-base",
          winner ? "font-bold text-zinc-900 dark:text-zinc-50" : "text-zinc-700 dark:text-zinc-300",
        )}
      >
        {name}
      </span>
    </div>
  );
}

export function MatchScoreboard({ fixture }: { fixture: Fixture }) {
  const kind = getStatusKind(fixture.status.short);
  const hasScore = isLiveKind(kind) || isFinishedKind(kind);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-center text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {fixture.league.name}
        {fixture.league.round ? ` · ${fixture.league.round}` : ""}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <TeamColumn
          name={fixture.home.name}
          logo={fixture.home.logo}
          winner={fixture.home.winner}
        />

        <div className="flex shrink-0 flex-col items-center gap-1 px-2">
          {hasScore ? (
            <span className="text-3xl font-bold tabular-nums text-zinc-900 sm:text-4xl dark:text-zinc-50">
              {fixture.home.goals ?? 0}
              <span className="mx-1.5 text-zinc-300 dark:text-zinc-600">–</span>
              {fixture.away.goals ?? 0}
            </span>
          ) : (
            <span className="text-lg font-semibold text-zinc-400 dark:text-zinc-500">vs</span>
          )}
          <StatusLine fixture={fixture} />
        </div>

        <TeamColumn
          name={fixture.away.name}
          logo={fixture.away.logo}
          winner={fixture.away.winner}
        />
      </div>
    </div>
  );
}
