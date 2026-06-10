/**
 * Two-row filter for /transfers: pick a league, then a club within it. Pure
 * links (`/transfers?league=…&team=…`) so selections are server-rendered,
 * shareable and need no client JS. Selecting a league jumps to its first club.
 */

import Link from "next/link";
import { LEAGUES, teamsForLeague, type FeaturedTeam } from "@/config";
import { cn } from "@/lib/utils";

function chip(active: boolean) {
  return cn(
    "block whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
    active
      ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
      : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900",
  );
}

export function TransferFilters({
  leagueSlug,
  teamId,
  teams,
}: {
  leagueSlug: string;
  teamId: number;
  teams: FeaturedTeam[];
}) {
  return (
    <div className="mt-4 space-y-3">
      <nav aria-label="League" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {LEAGUES.filter((l) => teamsForLeague(l.slug).length > 0).map((l) => {
            const first = teamsForLeague(l.slug)[0];
            const active = l.slug === leagueSlug;
            return (
              <li key={l.slug}>
                <Link
                  href={`/transfers?league=${l.slug}&team=${first.id}`}
                  aria-current={active ? "true" : undefined}
                  className={chip(active)}
                >
                  {l.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav aria-label="Club" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {teams.map((t) => {
            const active = t.id === teamId;
            return (
              <li key={t.id}>
                <Link
                  href={`/transfers?league=${leagueSlug}&team=${t.id}`}
                  aria-current={active ? "true" : undefined}
                  className={chip(active)}
                >
                  {t.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
