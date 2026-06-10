/**
 * Maps API-Football status short codes into the few UI categories the
 * scoreboard actually cares about. Centralized so ScoreCard, StatusBadge and
 * the match page all agree on what counts as "live".
 *
 * Reference codes (api-sports `fixture.status.short`):
 *   NS  TBD                         → scheduled (not started)
 *   1H  2H  ET  BT  P  LIVE  INT    → in play
 *   HT                              → half time
 *   FT  AET  PEN                    → finished
 *   PST CANC SUSP ABD AWD WO        → other (no normal result)
 */

export type StatusKind = "scheduled" | "live" | "halftime" | "finished" | "other";

const LIVE = new Set(["1H", "2H", "ET", "BT", "P", "LIVE", "INT"]);
const FINISHED = new Set(["FT", "AET", "PEN"]);
const SCHEDULED = new Set(["NS", "TBD"]);

export function getStatusKind(short: string): StatusKind {
  if (LIVE.has(short)) return "live";
  if (short === "HT") return "halftime";
  if (FINISHED.has(short)) return "finished";
  if (SCHEDULED.has(short)) return "scheduled";
  return "other";
}

/** True while the match is in play or at half time (i.e. should pulse/poll). */
export function isLiveKind(kind: StatusKind): boolean {
  return kind === "live" || kind === "halftime";
}

/** True once a normal scoreline exists (finished). */
export function isFinishedKind(kind: StatusKind): boolean {
  return kind === "finished";
}
