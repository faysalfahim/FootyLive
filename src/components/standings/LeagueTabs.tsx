/**
 * Horizontal, scrollable league switcher shared by /standings and
 * /league/[slug]. Real links (SEO + soft nav); the active league is a styled,
 * non-navigating span marked `aria-current`.
 */

import Link from "next/link";
import { LEAGUES } from "@/config";
import { cn } from "@/lib/utils";

export function LeagueTabs({ activeSlug }: { activeSlug: string }) {
  return (
    <nav aria-label="Competitions" className="mt-4 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {LEAGUES.map((league) => {
          const active = league.slug === activeSlug;
          const className = cn(
            "block whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            active
              ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900",
          );
          return (
            <li key={league.slug}>
              {active ? (
                <span aria-current="page" className={className}>
                  {league.name}
                </span>
              ) : (
                <Link href={`/league/${league.slug}`} className={className}>
                  {league.name}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
