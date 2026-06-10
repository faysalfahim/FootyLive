/**
 * Qualification/relegation zone shading for league tables.
 *
 * Exact European spots vary per competition and season, so this is a sensible
 * generic default (top 4 → Champions League, 5th → Europa, bottom 3 →
 * relegation) rather than a per-league rulebook. The thresholds are configurable
 * per call so a league page can override them later if needed.
 */

export type Zone = "championsLeague" | "europaLeague" | "relegation" | null;

export interface ZoneConfig {
  /** Positions 1..championsLeague qualify for the Champions League. */
  championsLeague: number;
  /** The single position after the CL cut-off mapped to Europa League (0 = none). */
  europaLeague: number;
  /** The bottom N positions are relegated. */
  relegation: number;
}

export const DEFAULT_ZONES: ZoneConfig = {
  championsLeague: 4,
  europaLeague: 5,
  relegation: 3,
};

export function getZone(rank: number, totalTeams: number, zones: ZoneConfig = DEFAULT_ZONES): Zone {
  if (rank <= zones.championsLeague) return "championsLeague";
  if (zones.europaLeague > 0 && rank === zones.europaLeague) return "europaLeague";
  if (rank > totalTeams - zones.relegation) return "relegation";
  return null;
}

/** Left-border accent class for a zone (used on the position cell). */
export const ZONE_BORDER: Record<Exclude<Zone, null>, string> = {
  championsLeague: "border-l-emerald-500",
  europaLeague: "border-l-sky-500",
  relegation: "border-l-red-500",
};

export const ZONE_LABEL: Record<Exclude<Zone, null>, string> = {
  championsLeague: "Champions League",
  europaLeague: "Europa League",
  relegation: "Relegation",
};
