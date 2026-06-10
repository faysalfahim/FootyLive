/**
 * Curated list of well-known clubs, used by the /transfers filter.
 *
 * API-Football's /transfers endpoint requires a single `team` id per request,
 * and on the free tier each call counts against the 100/day quota. So instead
 * of trying to list "all recent transfers" (which would need many calls), we
 * let the user pick from a hand-picked set of big clubs and fetch one team's
 * transfers at a time (cached 12h). Edit this list freely.
 *
 * `id` = API-Football team id. `leagueSlug` ties a team to a league in LEAGUES.
 */

export interface FeaturedTeam {
  id: number;
  name: string;
  /** URL-safe key (unused in routing today, handy for future per-team pages). */
  slug: string;
  /** Matches a `slug` in config/leagues.ts. */
  leagueSlug: string;
}

export const FEATURED_TEAMS: readonly FeaturedTeam[] = [
  // Premier League
  { id: 33, name: "Manchester United", slug: "manchester-united", leagueSlug: "premier-league" },
  { id: 40, name: "Liverpool", slug: "liverpool", leagueSlug: "premier-league" },
  { id: 50, name: "Manchester City", slug: "manchester-city", leagueSlug: "premier-league" },
  { id: 42, name: "Arsenal", slug: "arsenal", leagueSlug: "premier-league" },
  { id: 49, name: "Chelsea", slug: "chelsea", leagueSlug: "premier-league" },
  { id: 47, name: "Tottenham Hotspur", slug: "tottenham", leagueSlug: "premier-league" },
  // La Liga
  { id: 541, name: "Real Madrid", slug: "real-madrid", leagueSlug: "la-liga" },
  { id: 529, name: "Barcelona", slug: "barcelona", leagueSlug: "la-liga" },
  { id: 530, name: "Atlético Madrid", slug: "atletico-madrid", leagueSlug: "la-liga" },
  { id: 536, name: "Sevilla", slug: "sevilla", leagueSlug: "la-liga" },
  // Bundesliga
  { id: 157, name: "Bayern München", slug: "bayern-munich", leagueSlug: "bundesliga" },
  { id: 165, name: "Borussia Dortmund", slug: "borussia-dortmund", leagueSlug: "bundesliga" },
  { id: 168, name: "Bayer Leverkusen", slug: "bayer-leverkusen", leagueSlug: "bundesliga" },
  { id: 173, name: "RB Leipzig", slug: "rb-leipzig", leagueSlug: "bundesliga" },
  // Serie A
  { id: 496, name: "Juventus", slug: "juventus", leagueSlug: "serie-a" },
  { id: 505, name: "Inter", slug: "inter", leagueSlug: "serie-a" },
  { id: 489, name: "AC Milan", slug: "ac-milan", leagueSlug: "serie-a" },
  { id: 492, name: "Napoli", slug: "napoli", leagueSlug: "serie-a" },
  // Ligue 1
  { id: 85, name: "Paris Saint-Germain", slug: "psg", leagueSlug: "ligue-1" },
  { id: 81, name: "Marseille", slug: "marseille", leagueSlug: "ligue-1" },
  { id: 80, name: "Lyon", slug: "lyon", leagueSlug: "ligue-1" },
  { id: 91, name: "Monaco", slug: "monaco", leagueSlug: "ligue-1" },
] as const;

export function getFeaturedTeamById(id: number): FeaturedTeam | undefined {
  return FEATURED_TEAMS.find((t) => t.id === id);
}

/** Featured teams belonging to a given league slug, in declared order. */
export function teamsForLeague(leagueSlug: string): FeaturedTeam[] {
  return FEATURED_TEAMS.filter((t) => t.leagueSlug === leagueSlug);
}
