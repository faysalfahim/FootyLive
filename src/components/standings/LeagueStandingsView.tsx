/**
 * Async Server Component that fetches one league's table (cached 6h via
 * getStandings) and renders it, with a typed empty state when the data layer
 * degrades or the season has no table. Shared by /standings and /league/[slug].
 */

import { getStandings } from "@/lib/api";
import { DEFAULT_SEASON } from "@/config";
import { StandingsTable } from "./StandingsTable";

export async function LeagueStandingsView({
  leagueId,
  leagueName,
  season = DEFAULT_SEASON,
}: {
  leagueId: number;
  leagueName: string;
  season?: number;
}) {
  const data = await getStandings(leagueId, season);

  if (!data || data.standings.length === 0) {
    return (
      <div
        role="status"
        className="mt-6 rounded-lg border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700"
      >
        <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
          Standings unavailable for {leagueName}
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
          The table couldn’t be loaded for the {season}/{(season + 1) % 100} season. Please check
          back later.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <p className="mb-3 text-sm text-zinc-500 dark:text-zinc-400">
        {data.league.name} · {season}/{String((season + 1) % 100).padStart(2, "0")} season
      </p>
      <StandingsTable rows={data.standings} />
    </div>
  );
}
