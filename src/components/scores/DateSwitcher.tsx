/**
 * Yesterday / Today / Tomorrow switcher. Renders real links to
 * `/scores?date=YYYY-MM-DD`, so each day is shareable and SEO-crawlable and the
 * server re-renders fixtures-by-date (cached) on navigation. Server Component —
 * no client JS needed; the App Router does a soft nav.
 *
 * Dates are UTC to match the API's default timezone and the server cache key.
 */

import Link from "next/link";
import { addDaysISO, cn, formatDayLabel } from "@/lib/utils";

export function DateSwitcher({ selected, today }: { selected: string; today: string }) {
  const days = [
    { label: "Yesterday", date: addDaysISO(today, -1) },
    { label: "Today", date: today },
    { label: "Tomorrow", date: addDaysISO(today, 1) },
  ];

  return (
    <nav aria-label="Match day" className="mt-4">
      <ul className="flex gap-2">
        {days.map((d) => {
          const active = d.date === selected;
          return (
            <li key={d.date} className="flex-1 sm:flex-none">
              <Link
                href={`/scores?date=${d.date}`}
                aria-current={active ? "date" : undefined}
                className={cn(
                  "flex flex-col items-center rounded-lg border px-4 py-2 text-center transition-colors sm:flex-row sm:gap-2",
                  active
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900",
                )}
              >
                <span className="text-sm font-medium">{d.label}</span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  {formatDayLabel(d.date)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
