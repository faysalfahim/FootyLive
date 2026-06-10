/**
 * Renders structured transfer records (not articles): player, from → to clubs,
 * a loan/permanent/fee badge, and the date. Server Component.
 */

import { Crest } from "@/components/scores/Crest";
import { cn, formatDate } from "@/lib/utils";
import type { Transfer, Team } from "@/lib/api";

/** Categorize the vendor's free-text `type` into a badge style. */
function typeBadge(type: string | null): { label: string; className: string } {
  const t = (type ?? "").toLowerCase();
  if (t.includes("loan"))
    return {
      label: type!,
      className: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
    };
  if (t.includes("free"))
    return {
      label: type!,
      className: "bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300",
    };
  if (/[€$£\d]/.test(t))
    return {
      label: type!,
      className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
    };
  return {
    label: type && t !== "n/a" ? type : "Transfer",
    className: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  };
}

function ClubBadge({ team, muted }: { team: Team | null; muted?: boolean }) {
  if (!team) return <span className="text-sm text-zinc-400 dark:text-zinc-600">—</span>;
  return (
    <span className={cn("inline-flex items-center gap-1.5", muted && "opacity-80")}>
      <Crest src={team.logo} size={18} alt={`${team.name} crest`} />
      <span className="truncate text-sm text-zinc-700 dark:text-zinc-300">{team.name}</span>
    </span>
  );
}

export function TransferList({ transfers }: { transfers: Transfer[] }) {
  return (
    <ul className="mt-6 space-y-2">
      {transfers.map((t, i) => {
        const badge = typeBadge(t.type);
        return (
          <li
            key={`${t.playerId}-${t.date}-${i}`}
            className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="min-w-0">
              <p className="font-medium text-zinc-900 dark:text-zinc-50">{t.playerName}</p>
              <div className="mt-1 flex items-center gap-2 text-sm">
                <ClubBadge team={t.from} muted />
                <span aria-hidden className="text-zinc-400 dark:text-zinc-600">
                  →
                </span>
                <ClubBadge team={t.to} />
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", badge.className)}>
                {badge.label}
              </span>
              <time
                dateTime={t.date}
                className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400"
              >
                {formatDate(t.date)}
              </time>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
