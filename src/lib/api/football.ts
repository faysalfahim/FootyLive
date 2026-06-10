/**
 * Typed football data functions — the public API the rest of the app uses.
 *
 * Responsibilities:
 *  1. Call the server-only client (`apiFetch`).
 *  2. Normalize raw api-sports shapes into our clean domain types.
 *  3. Cache each read with `unstable_cache` so all visitors share ONE copy and
 *     the vendor is hit at most once per TTL window (see config/refresh.ts for
 *     the quota math).
 *  4. Degrade gracefully: on any error (network, quota, parse) return the last
 *     good cached value if we have one, else a typed empty state — never throw
 *     into a page/route.
 *
 * Caching design: `unstable_cache` is the single cache layer here. The inner
 * `apiFetch` is left uncached (no `revalidate`), so we don't double-cache; the
 * `unstable_cache` entry lives in the same shared, persisted Data Cache that a
 * fetch `revalidate` would use, keyed by the function args.
 */

import "server-only";
import { unstable_cache } from "next/cache";
import { apiFetch, ApiFootballError } from "./client";
import { REVALIDATE, CACHE_TAGS } from "@/config/refresh";
import type {
  RawFixture,
  RawStandingsLeague,
  RawTransfersBlock,
  Fixture,
  LiveScore,
  LeagueStandings,
  Standing,
  Transfer,
} from "./types";

/* ───────────────────────────── normalizers ───────────────────────────── */

function normalizeFixture(raw: RawFixture): Fixture {
  return {
    id: raw.fixture.id,
    date: raw.fixture.date,
    timestamp: raw.fixture.timestamp,
    status: {
      short: raw.fixture.status.short,
      long: raw.fixture.status.long,
      elapsed: raw.fixture.status.elapsed,
    },
    league: { id: raw.league.id, name: raw.league.name, round: raw.league.round },
    venue: raw.fixture.venue
      ? { name: raw.fixture.venue.name, city: raw.fixture.venue.city }
      : null,
    home: {
      id: raw.teams.home.id,
      name: raw.teams.home.name,
      logo: raw.teams.home.logo,
      goals: raw.goals.home,
      winner: raw.teams.home.winner,
    },
    away: {
      id: raw.teams.away.id,
      name: raw.teams.away.name,
      logo: raw.teams.away.logo,
      goals: raw.goals.away,
      winner: raw.teams.away.winner,
    },
  };
}

function normalizeLiveScore(raw: RawFixture): LiveScore {
  return {
    fixtureId: raw.fixture.id,
    league: { id: raw.league.id, name: raw.league.name },
    status: raw.fixture.status.short,
    minute: raw.fixture.status.elapsed,
    home: {
      id: raw.teams.home.id,
      name: raw.teams.home.name,
      logo: raw.teams.home.logo,
      goals: raw.goals.home,
    },
    away: {
      id: raw.teams.away.id,
      name: raw.teams.away.name,
      logo: raw.teams.away.logo,
      goals: raw.goals.away,
    },
  };
}

function normalizeStandingRow(
  raw: RawStandingsLeague["league"]["standings"][number][number],
): Standing {
  return {
    rank: raw.rank,
    team: { id: raw.team.id, name: raw.team.name, logo: raw.team.logo },
    points: raw.points,
    goalsDiff: raw.goalsDiff,
    played: raw.all.played,
    win: raw.all.win,
    draw: raw.all.draw,
    lose: raw.all.lose,
    goalsFor: raw.all.goals.for,
    goalsAgainst: raw.all.goals.against,
    form: raw.form,
    group: raw.group,
  };
}

function normalizeTransfers(blocks: RawTransfersBlock[]): Transfer[] {
  const out: Transfer[] = [];
  for (const block of blocks) {
    for (const t of block.transfers) {
      out.push({
        playerId: block.player.id,
        playerName: block.player.name,
        date: t.date,
        type: t.type,
        from: t.teams.out
          ? { id: t.teams.out.id, name: t.teams.out.name, logo: t.teams.out.logo }
          : null,
        to: t.teams.in ? { id: t.teams.in.id, name: t.teams.in.name, logo: t.teams.in.logo } : null,
      });
    }
  }
  // Most-recent first.
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/* ───────────────────── graceful-degradation wrapper ──────────────────── */

/**
 * Best-effort "last good value" store. Lives in module scope, so it survives
 * across requests within a warm serverless instance and shields a page from a
 * transient upstream failure between cache windows. (The durable shared copy is
 * the Data Cache via `unstable_cache`; this is just an extra in-memory cushion.)
 */
const lastGood = new Map<string, unknown>();

async function withFallback<T>(key: string, empty: T, producer: () => Promise<T>): Promise<T> {
  try {
    const data = await producer();
    lastGood.set(key, data);
    return data;
  } catch (err) {
    const status = err instanceof ApiFootballError ? ` (status ${err.status})` : "";
    console.error(
      `[api-football] ${key} failed${status}:`,
      err instanceof Error ? err.message : err,
    );
    return (lastGood.get(key) as T | undefined) ?? empty;
  }
}

/* ──────────────────────── cached data producers ──────────────────────── */
// Each `unstable_cache` instance is created once at module load. Args passed to
// the returned function are folded into the cache key automatically.

const cachedLiveFixtures = unstable_cache(
  async (): Promise<LiveScore[]> => {
    const raw = await apiFetch<RawFixture>("/fixtures", { live: "all" });
    return raw.map(normalizeLiveScore);
  },
  ["football", "live-fixtures"],
  { revalidate: REVALIDATE.liveFixtures, tags: [CACHE_TAGS.liveFixtures] },
);

const cachedFixturesByDate = unstable_cache(
  async (date: string): Promise<Fixture[]> => {
    const raw = await apiFetch<RawFixture>("/fixtures", { date });
    return raw.map(normalizeFixture);
  },
  ["football", "fixtures-by-date"],
  { revalidate: REVALIDATE.fixturesByDate, tags: [CACHE_TAGS.fixtures] },
);

const cachedFixtureById = unstable_cache(
  async (id: number): Promise<Fixture | null> => {
    const raw = await apiFetch<RawFixture>("/fixtures", { id });
    return raw.length ? normalizeFixture(raw[0]) : null;
  },
  ["football", "fixture-by-id"],
  { revalidate: REVALIDATE.fixtureById, tags: [CACHE_TAGS.fixtures] },
);

const cachedStandings = unstable_cache(
  async (leagueId: number, season: number): Promise<LeagueStandings | null> => {
    const raw = await apiFetch<RawStandingsLeague>("/standings", { league: leagueId, season });
    const entry = raw[0];
    if (!entry) return null;
    // Flatten groups (single group for league play; multiple for cups/UCL).
    const rows = entry.league.standings.flat().map(normalizeStandingRow);
    return {
      league: {
        id: entry.league.id,
        name: entry.league.name,
        country: entry.league.country,
        logo: entry.league.logo,
        season: entry.league.season,
      },
      standings: rows,
    };
  },
  ["football", "standings"],
  { revalidate: REVALIDATE.standings, tags: [CACHE_TAGS.standings] },
);

const cachedTransfers = unstable_cache(
  async (teamId: number): Promise<Transfer[]> => {
    const raw = await apiFetch<RawTransfersBlock>("/transfers", { team: teamId });
    return normalizeTransfers(raw);
  },
  ["football", "transfers"],
  { revalidate: REVALIDATE.transfers, tags: [CACHE_TAGS.transfers] },
);

/* ─────────────────────────── public functions ────────────────────────── */

/** Live, in-play matches across all competitions. Empty array when none/erroring. */
export function getLiveFixtures(): Promise<LiveScore[]> {
  return withFallback<LiveScore[]>("live-fixtures", [], () => cachedLiveFixtures());
}

/** All fixtures for an ISO date (YYYY-MM-DD). */
export function getFixturesByDate(date: string): Promise<Fixture[]> {
  return withFallback<Fixture[]>(`fixtures:${date}`, [], () => cachedFixturesByDate(date));
}

/** A single fixture's detail, or null if not found/erroring. */
export function getFixtureById(id: number): Promise<Fixture | null> {
  return withFallback<Fixture | null>(`fixture:${id}`, null, () => cachedFixtureById(id));
}

/** Full league table for a competition + season. */
export function getStandings(leagueId: number, season: number): Promise<LeagueStandings | null> {
  return withFallback<LeagueStandings | null>(`standings:${leagueId}:${season}`, null, () =>
    cachedStandings(leagueId, season),
  );
}

/**
 * Transfers for a team. The vendor's /transfers endpoint requires a `team` (or
 * `player`) parameter, so without `teamId` we return an empty list rather than
 * spend a request on an invalid call.
 */
export function getTransfers(teamId?: number): Promise<Transfer[]> {
  if (teamId === undefined) return Promise.resolve([]);
  return withFallback<Transfer[]>(`transfers:${teamId}`, [], () => cachedTransfers(teamId));
}
