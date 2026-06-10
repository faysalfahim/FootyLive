/**
 * /transfers — structured transfer records (not articles).
 *
 * API-Football's /transfers needs one team per request, so the page shows one
 * club's transfers at a time (cached 12h) with league/club filters. Selection
 * is driven by `?league=` and `?team=` for shareable, server-rendered views.
 */

import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { TransferFilters } from "@/components/transfers/TransferFilters";
import { TransferList } from "@/components/transfers/TransferList";
import { getTransfers } from "@/lib/api";
import { getLeagueBySlug, getFeaturedTeamById, teamsForLeague, LEAGUES } from "@/config";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Transfers",
  description:
    "Latest football transfers — players, the clubs they moved between, loan or permanent deals and dates — for Europe's biggest teams.",
  path: "/transfers",
});

const DEFAULT_LEAGUE = LEAGUES[0].slug; // premier-league

interface PageProps {
  searchParams: Promise<{ league?: string; team?: string }>;
}

export default async function TransfersPage({ searchParams }: PageProps) {
  const { league, team } = await searchParams;

  // Resolve a valid league (default PL) and its featured clubs.
  const leagueSlug = league && getLeagueBySlug(league) ? league : DEFAULT_LEAGUE;
  const teams = teamsForLeague(leagueSlug);

  // Resolve the selected team: must be valid AND belong to the chosen league;
  // otherwise fall back to the league's first club.
  const requestedId = Number(team);
  const requested = getFeaturedTeamById(requestedId);
  const selected = requested && requested.leagueSlug === leagueSlug ? requested : teams[0];

  const transfers = selected ? await getTransfers(selected.id) : [];

  return (
    <Container className="py-10">
      <PageHeader
        title="Transfers"
        description="Confirmed and historical moves for top clubs — player, clubs, deal type and date."
      />

      <TransferFilters leagueSlug={leagueSlug} teamId={selected?.id ?? 0} teams={teams} />

      {selected && (
        <h2 className="mt-6 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {selected.name} transfers
        </h2>
      )}

      {transfers.length > 0 ? (
        <TransferList transfers={transfers} />
      ) : (
        <div
          role="status"
          className="mt-6 rounded-lg border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700"
        >
          <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
            No transfers to show
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
            Transfer records for {selected?.name ?? "this club"} couldn’t be loaded right now.
          </p>
        </div>
      )}
    </Container>
  );
}
