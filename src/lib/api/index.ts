/**
 * Public surface of the football data-access layer.
 *
 * Server Components and our internal Route Handlers import data functions from
 * `@/lib/api` only — never `./client` (server-only) directly. The browser never
 * imports any of this; it talks to our `/api/*` route handlers instead.
 */

export {
  getLiveFixtures,
  getFixturesByDate,
  getFixtureById,
  getStandings,
  getTransfers,
} from "./football";

export { ApiFootballError } from "./client";

// Normalized domain types for consumers (routes, components).
export type {
  Team,
  League,
  Fixture,
  FixtureTeam,
  FixtureStatus,
  LiveScore,
  Standing,
  LeagueStandings,
  Transfer,
} from "./types";
