/**
 * Small, dependency-free utility helpers used across the app.
 */

/**
 * Conditionally join class names. A tiny `clsx` stand-in so we don't pull a
 * dependency for Phase 1. Falsy values are skipped.
 *
 * @example cn("p-2", isActive && "bg-black", undefined) // "p-2 bg-black"
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Format an ISO timestamp as a short, locale-aware kickoff time (e.g. "15:00"). */
export function formatKickoffTime(iso: string, locale = "en-GB"): string {
  return new Date(iso).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Format an ISO timestamp as a readable date (e.g. "10 Jun 2026"). */
export function formatDate(iso: string, locale = "en-GB"): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ──────────────────────────── date helpers ──────────────────────────── */
// We key fixtures by UTC calendar date to match api-sports' default timezone,
// so "today" is consistent between the server cache key and the client.

/** Today's date as an ISO `YYYY-MM-DD` string in UTC. */
export function todayISO(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Add `days` (may be negative) to a `YYYY-MM-DD` string, returning the same format. */
export function addDaysISO(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** True for a well-formed `YYYY-MM-DD` calendar date. */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Format a `YYYY-MM-DD` string as a short weekday + day, e.g. "Wed 10 Jun". */
export function formatDayLabel(isoDate: string, locale = "en-GB"): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** Human "x ago" from an epoch-ms timestamp (e.g. "just now", "12s ago", "3m ago"). */
export function formatTimeAgo(timestampMs: number, now: number = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - timestampMs) / 1000));
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

/** Lowercase, hyphenate and strip non-url-safe chars to build a slug. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
