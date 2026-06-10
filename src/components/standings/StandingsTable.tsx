/**
 * Responsive league table: position, crest, team, P/W/D/L, GD, points.
 *
 * - Mobile-first: P/W/D/L collapse on small screens (kept on `sm`+); Pos, team,
 *   GD and Pts always show, so the table never needs horizontal scrolling.
 * - Zone shading via a colored left border on the position cell + a legend.
 * - Server Component (pure presentation).
 */

import { Crest } from "@/components/scores/Crest";
import { cn } from "@/lib/utils";
import { getZone, ZONE_BORDER, ZONE_LABEL, type Zone } from "@/lib/standings-zones";
import type { Standing } from "@/lib/api";

function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn("px-2 py-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400", className)}
    >
      {children}
    </th>
  );
}

function Td({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <td className={cn("px-2 py-2.5 text-sm tabular-nums", className)}>{children}</td>;
}

function LegendDot({ zone }: { zone: Exclude<Zone, null> }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2.5 w-2.5 rounded-full border-l-4", ZONE_BORDER[zone])} aria-hidden />
      <span className="text-xs text-zinc-500 dark:text-zinc-400">{ZONE_LABEL[zone]}</span>
    </span>
  );
}

export function StandingsTable({ rows }: { rows: Standing[] }) {
  const total = rows.length;
  // Only show zones the table actually has rows for (avoids a CL dot on a 4-row group).
  const zonesPresent = new Set(
    rows.map((r) => getZone(r.rank, total)).filter(Boolean) as Exclude<Zone, null>[],
  );

  return (
    <div>
      <div className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full border-collapse">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-left dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <Th className="w-10 text-center">#</Th>
              <Th>Team</Th>
              <Th className="w-8 text-center">P</Th>
              <Th className="hidden w-8 text-center sm:table-cell">W</Th>
              <Th className="hidden w-8 text-center sm:table-cell">D</Th>
              <Th className="hidden w-8 text-center sm:table-cell">L</Th>
              <Th className="w-10 text-center">GD</Th>
              <Th className="w-10 text-center">Pts</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {rows.map((row) => {
              const zone = getZone(row.rank, total);
              return (
                <tr
                  key={row.team.id}
                  className="bg-white hover:bg-zinc-50 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                >
                  <Td
                    className={cn(
                      "border-l-4 text-center font-medium text-zinc-500 dark:text-zinc-400",
                      zone ? ZONE_BORDER[zone] : "border-l-transparent",
                    )}
                  >
                    {row.rank}
                  </Td>
                  <td className="px-2 py-2.5">
                    <div className="flex items-center gap-2">
                      <Crest src={row.team.logo} size={20} alt={`${row.team.name} crest`} />
                      <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        {row.team.name}
                      </span>
                    </div>
                  </td>
                  <Td className="text-center text-zinc-600 dark:text-zinc-300">{row.played}</Td>
                  <Td className="hidden text-center text-zinc-600 sm:table-cell dark:text-zinc-300">
                    {row.win}
                  </Td>
                  <Td className="hidden text-center text-zinc-600 sm:table-cell dark:text-zinc-300">
                    {row.draw}
                  </Td>
                  <Td className="hidden text-center text-zinc-600 sm:table-cell dark:text-zinc-300">
                    {row.lose}
                  </Td>
                  <Td className="text-center text-zinc-600 dark:text-zinc-300">
                    {row.goalsDiff > 0 ? `+${row.goalsDiff}` : row.goalsDiff}
                  </Td>
                  <Td className="text-center font-bold text-zinc-900 dark:text-zinc-50">
                    {row.points}
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {zonesPresent.size > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {(["championsLeague", "europaLeague", "relegation"] as const)
            .filter((z) => zonesPresent.has(z))
            .map((z) => (
              <LegendDot key={z} zone={z} />
            ))}
        </div>
      )}
    </div>
  );
}
