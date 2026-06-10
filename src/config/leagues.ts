/**
 * Static catalogue of the leagues/competitions we surface.
 *
 * `id` is the **API-Football (api-sports.io) league id** — passed straight to
 * `getStandings(leagueId, season)`. `slug` is our own URL-safe key used by the
 * dynamic `/league/[slug]` route. Keep slugs stable — they are part of our
 * public, indexable URLs.
 */

export interface League {
  /** API-Football league id (api-sports.io). */
  id: number;
  /** URL slug used by /league/[slug]. Stable, lowercase, hyphenated. */
  slug: string;
  /** Display name. */
  name: string;
  /** Country / region the competition belongs to. */
  country: string;
  /** Short code shown in compact UIs (e.g. table badges, tabs). */
  code: string;
}

export const LEAGUES: readonly League[] = [
  { id: 39, slug: "premier-league", name: "Premier League", country: "England", code: "PL" },
  { id: 140, slug: "la-liga", name: "La Liga", country: "Spain", code: "LAL" },
  { id: 78, slug: "bundesliga", name: "Bundesliga", country: "Germany", code: "BUN" },
  { id: 135, slug: "serie-a", name: "Serie A", country: "Italy", code: "SA" },
  { id: 61, slug: "ligue-1", name: "Ligue 1", country: "France", code: "L1" },
  {
    id: 2,
    slug: "champions-league",
    name: "UEFA Champions League",
    country: "Europe",
    code: "UCL",
  },
] as const;

/** Convenience lookup by slug for the /league/[slug] route. */
export function getLeagueBySlug(slug: string): League | undefined {
  return LEAGUES.find((l) => l.slug === slug);
}

/** Convenience lookup by API-Football league id. */
export function getLeagueById(id: number): League | undefined {
  return LEAGUES.find((l) => l.id === id);
}
