/**
 * Client scoreboard: hydrates from server-rendered fixtures, then (for today
 * only) polls OUR cached /api/scores/live route and merges live goals/minutes
 * into the matching fixtures. No vendor key touches the browser.
 *
 * Polling-vs-revalidation split:
 *   - The browser polls every CLIENT_POLL.liveScores seconds (default 60s).
 *   - That route is server-cached for REVALIDATE.liveFixtures (300s), so most
 *     polls return the same shared copy and the upstream vendor is still called
 *     at most once per 5 minutes — independent of how many tabs are open.
 *   - Polling pauses when the tab is hidden (visibilitychange) and never runs
 *     for past/future days.
 */

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CLIENT_POLL } from "@/config/refresh";
import { getStatusKind, isLiveKind } from "@/lib/match-status";
import { useInterval } from "@/lib/hooks/useInterval";
import type { Fixture, LiveScore } from "@/lib/api";
import { ScoreCard } from "./ScoreCard";
import { LivePulse } from "./LivePulse";
import { TimeAgo } from "./TimeAgo";

interface LeagueGroup {
  league: { id: number; name: string };
  fixtures: Fixture[];
  hasLive: boolean;
}

/** Patch live goals/status/minute onto the matching server-rendered fixtures. */
function mergeLive(fixtures: Fixture[], live: LiveScore[]): Fixture[] {
  if (live.length === 0) return fixtures;
  const byId = new Map(live.map((l) => [l.fixtureId, l]));
  return fixtures.map((f) => {
    const l = byId.get(f.id);
    if (!l) return f;
    return {
      ...f,
      status: { ...f.status, short: l.status, elapsed: l.minute },
      home: { ...f.home, goals: l.home.goals },
      away: { ...f.away, goals: l.away.goals },
    };
  });
}

/** Group fixtures by league; live leagues float to the top, then alphabetical. */
function groupByLeague(fixtures: Fixture[]): LeagueGroup[] {
  const map = new Map<number, LeagueGroup>();
  for (const f of fixtures) {
    let g = map.get(f.league.id);
    if (!g) {
      g = { league: { id: f.league.id, name: f.league.name }, fixtures: [], hasLive: false };
      map.set(f.league.id, g);
    }
    g.fixtures.push(f);
    if (isLiveKind(getStatusKind(f.status.short))) g.hasLive = true;
  }
  for (const g of map.values()) g.fixtures.sort((a, b) => a.timestamp - b.timestamp);
  return [...map.values()].sort((a, b) => {
    if (a.hasLive !== b.hasLive) return a.hasLive ? -1 : 1;
    return a.league.name.localeCompare(b.league.name);
  });
}

export function LiveScoreBoard({
  initialFixtures,
  isToday,
}: {
  initialFixtures: Fixture[];
  isToday: boolean;
}) {
  const [fixtures, setFixtures] = useState<Fixture[]>(initialFixtures);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  // Tab visibility, seeded from the live value so we never poll a hidden tab.
  const [isVisible, setIsVisible] = useState(() =>
    typeof document === "undefined" ? true : document.visibilityState === "visible",
  );

  const poll = useCallback(async () => {
    try {
      const res = await fetch("/api/scores/live", { cache: "no-store" });
      if (!res.ok) return; // keep current data on a bad response
      const json = (await res.json()) as { data: LiveScore[] };
      setFixtures((prev) => mergeLive(prev, json.data));
      setLastUpdated(Date.now());
    } catch {
      // Network blip: silently keep the last good data — never crash the board.
    }
  }, []);

  // Track tab visibility (state is set only inside the event callback).
  useEffect(() => {
    if (!isToday) return;
    const onVisibility = () => setIsVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [isToday]);

  // Derived (not stored): pause when the day isn't today or the tab is hidden.
  // `immediate` makes the board refresh the moment it (re)starts — on mount and
  // whenever the tab refocuses — rather than after a full interval.
  const delay = isToday && isVisible ? CLIENT_POLL.liveScores * 1000 : null;
  useInterval(poll, delay, { immediate: true });

  const groups = useMemo(() => groupByLeague(fixtures), [fixtures]);
  const liveCount = useMemo(
    () => fixtures.filter((f) => isLiveKind(getStatusKind(f.status.short))).length,
    [fixtures],
  );

  if (fixtures.length === 0) {
    return (
      <div
        role="status"
        className="mt-8 rounded-lg border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700"
      >
        <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
          {isToday ? "No live matches right now" : "No matches scheduled for this day"}
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
          {isToday
            ? "Check back when games kick off, or browse another day."
            : "Try another date above."}
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Match scoreboard" className="mt-4">
      <div className="flex h-6 items-center justify-between">
        {liveCount > 0 ? (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            <LivePulse />
            {liveCount} live
          </span>
        ) : (
          <span aria-hidden />
        )}
        <TimeAgo timestamp={lastUpdated} />
      </div>

      <div className="mt-3 space-y-6">
        {groups.map((group) => (
          <section key={group.league.id} aria-label={group.league.name} className="space-y-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {group.league.name}
              {group.hasLive && <LivePulse label="" />}
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {group.fixtures.map((fixture) => (
                <ScoreCard key={fixture.id} fixture={fixture} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
