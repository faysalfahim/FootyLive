/**
 * Small animated "LIVE" indicator: a pulsing red dot with an optional label.
 * Pure CSS animation (Tailwind `animate-ping`); the ping respects
 * `prefers-reduced-motion` (disabled globally in globals.css). The dot is
 * decorative (`aria-hidden`); meaning is conveyed by the visible label, or an
 * sr-only "Live" when the dot is shown alone (e.g. next to a minute).
 */

import { cn } from "@/lib/utils";

export function LivePulse({
  label = "LIVE",
  className,
}: {
  /** Set to "" to render the dot only (e.g. inline next to a minute). */
  label?: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="relative flex h-2 w-2" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
      </span>
      {label !== "" ? (
        <span className="text-xs font-semibold uppercase tracking-wide text-red-600 dark:text-red-500">
          {label}
        </span>
      ) : (
        <span className="sr-only">Live</span>
      )}
    </span>
  );
}
