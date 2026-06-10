/**
 * Types for the API-Football (api-sports.io, v3) data layer.
 *
 * Two layers live here on purpose:
 *
 *  1. `Raw*` types  — the *subset* of the vendor's response shape we actually
 *                     read. Used only inside this module to type `apiFetch`
 *                     results before normalization. We model just the fields we
 *                     use, not the entire (large) upstream schema.
 *
 *  2. Normalized types (Team, League, Fixture, LiveScore, Standing, Transfer)
 *                     — the clean shapes the rest of the app consumes. Routes
 *                     and components only ever see these, never `Raw*`.
 *
 * Keeping the boundary here means a provider change touches only this file +
 * the mappers in football.ts.
 */

/* ───────────────────────── Vendor envelope ───────────────────────── */

/**
 * Every api-sports.io response is wrapped in this envelope. `response` holds the
 * payload array; `errors` is `[]` on success or a `{ field: message }` map on
 * failure (including quota exhaustion, which reports under `errors.requests`).
 *
 * Example (truncated):
 * {
 *   "get": "fixtures",
 *   "parameters": { "live": "all" },
 *   "errors": [],
 *   "results": 2,
 *   "paging": { "current": 1, "total": 1 },
 *   "response": [ ... ]
 * }
 */
export interface ApiEnvelope<TItem> {
  get: string;
  parameters: Record<string, string> | unknown[];
  errors: string[] | Record<string, string>;
  results: number;
  paging: { current: number; total: number };
  response: TItem[];
}

/* ───────────────────────── Raw vendor shapes ──────────────────────── */

interface RawTeamInFixture {
  id: number;
  name: string;
  logo: string | null;
  winner: boolean | null;
}

/**
 * Item from GET /fixtures (and /fixtures?live=all, /fixtures?date=, /fixtures?id=).
 *
 * Example:
 * {
 *   "fixture": {
 *     "id": 1035041,
 *     "date": "2026-06-10T19:00:00+00:00",
 *     "timestamp": 1781456400,
 *     "status": { "long": "Second Half", "short": "2H", "elapsed": 67 }
 *   },
 *   "league": { "id": 39, "name": "Premier League", "country": "England",
 *               "logo": "...", "flag": "...", "season": 2025,
 *               "round": "Regular Season - 35" },
 *   "teams": {
 *     "home": { "id": 33, "name": "Manchester United", "logo": "...", "winner": null },
 *     "away": { "id": 40, "name": "Liverpool",         "logo": "...", "winner": null }
 *   },
 *   "goals": { "home": 1, "away": 2 }
 * }
 */
export interface RawFixture {
  fixture: {
    id: number;
    date: string;
    timestamp: number;
    status: { long: string; short: string; elapsed: number | null };
    venue?: { id: number | null; name: string | null; city: string | null } | null;
  };
  league: {
    id: number;
    name: string;
    country: string | null;
    logo: string | null;
    season: number;
    round: string | null;
  };
  teams: { home: RawTeamInFixture; away: RawTeamInFixture };
  goals: { home: number | null; away: number | null };
}

/**
 * Item from GET /standings?league={id}&season={year}. The `response` array holds
 * one league object; `standings` is an array of groups, each an array of rows
 * (most leagues have a single group → `standings[0]`).
 *
 * Example (one row):
 * {
 *   "rank": 1,
 *   "team": { "id": 50, "name": "Manchester City", "logo": "..." },
 *   "points": 89, "goalsDiff": 61, "form": "WWWDW", "group": "Premier League",
 *   "all": { "played": 38, "win": 28, "draw": 5, "lose": 5,
 *            "goals": { "for": 94, "against": 33 } }
 * }
 */
export interface RawStandingsLeague {
  league: {
    id: number;
    name: string;
    country: string | null;
    logo: string | null;
    season: number;
    standings: RawStandingRow[][];
  };
}

export interface RawStandingRow {
  rank: number;
  team: { id: number; name: string; logo: string | null };
  points: number;
  goalsDiff: number;
  group: string | null;
  form: string | null;
  all: {
    played: number;
    win: number;
    draw: number;
    lose: number;
    goals: { for: number; against: number };
  };
}

interface RawTransferTeam {
  id: number;
  name: string;
  logo: string | null;
}

/**
 * Item from GET /transfers?team={id}. Each block is one player with a list of
 * their transfers.
 *
 * Example:
 * {
 *   "player": { "id": 35845, "name": "R. Lukaku" },
 *   "update": "2026-01-04T00:00:00+00:00",
 *   "transfers": [
 *     { "date": "2025-08-29", "type": "Loan",
 *       "teams": { "in":  { "id": 487, "name": "Lazio",   "logo": "..." },
 *                  "out": { "id": 49,  "name": "Chelsea", "logo": "..." } } }
 *   ]
 * }
 */
export interface RawTransfersBlock {
  player: { id: number; name: string };
  update: string;
  transfers: Array<{
    date: string;
    type: string | null;
    teams: { in: RawTransferTeam | null; out: RawTransferTeam | null };
  }>;
}

/* ───────────────────────── Normalized app types ───────────────────── */

/** A club/team, trimmed to what the UI renders. */
export interface Team {
  id: number;
  name: string;
  logo: string | null;
}

/** A competition. */
export interface League {
  id: number;
  name: string;
  country: string | null;
  logo: string | null;
  season: number;
}

export interface FixtureStatus {
  /** Short code: "NS", "1H", "HT", "2H", "FT", "PST", … */
  short: string;
  /** Human label: "Not Started", "Second Half", "Match Finished", … */
  long: string;
  /** Minutes elapsed when in play, else null. */
  elapsed: number | null;
}

export interface FixtureTeam {
  id: number;
  name: string;
  logo: string | null;
  goals: number | null;
  winner: boolean | null;
}

/** A normalized fixture (scheduled, in-play or finished). */
export interface Fixture {
  id: number;
  /** ISO 8601 kickoff (UTC). */
  date: string;
  timestamp: number;
  status: FixtureStatus;
  league: { id: number; name: string; round: string | null };
  /** Stadium, when the vendor provides it. */
  venue: { name: string | null; city: string | null } | null;
  home: FixtureTeam;
  away: FixtureTeam;
}

/**
 * A leaner shape for the live scoreboard. Live scores ARE fixtures, but the
 * board only needs names, crests, goals, the minute and the status code — so we
 * model exactly that to keep payloads small for frequent polling.
 */
export interface LiveScore {
  fixtureId: number;
  league: { id: number; name: string };
  /** status.short, e.g. "1H", "HT", "2H", "ET". */
  status: string;
  /** Minutes played, null between periods. */
  minute: number | null;
  home: Team & { goals: number | null };
  away: Team & { goals: number | null };
}

/** One row of a league table. */
export interface Standing {
  rank: number;
  team: Team;
  points: number;
  goalsDiff: number;
  played: number;
  win: number;
  draw: number;
  lose: number;
  goalsFor: number;
  goalsAgainst: number;
  /** Recent results string, e.g. "WWDLW". */
  form: string | null;
  /** Group/conference label where relevant (e.g. UCL groups). */
  group: string | null;
}

/** Standings response bundles the league context with its table. */
export interface LeagueStandings {
  league: League;
  standings: Standing[];
}

/** A single player transfer/move. */
export interface Transfer {
  playerId: number;
  playerName: string;
  /** ISO date of the move. */
  date: string;
  /** "Loan", "Free", "€ 50M", "N/A", … as reported by the vendor. */
  type: string | null;
  from: Team | null;
  to: Team | null;
}
