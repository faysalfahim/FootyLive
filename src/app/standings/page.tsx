/**
 * /standings — league tables hub.
 *
 * Server-rendered. Shows the Premier League table by default with a tab bar to
 * switch competitions (each tab links to /league/[slug]). The table itself is
 * fetched in <LeagueStandingsView> (cached 6h).
 */

import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { LeagueTabs } from "@/components/standings/LeagueTabs";
import { LeagueStandingsView } from "@/components/standings/LeagueStandingsView";
import { StandingsTableSkeleton } from "@/components/standings/StandingsTableSkeleton";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { LEAGUES } from "@/config";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Standings",
  description:
    "Up-to-date league standings and tables for the Premier League, La Liga, Serie A, Bundesliga, Ligue 1 and the Champions League.",
  path: "/standings",
});

// Premier League is the default landing table.
const DEFAULT = LEAGUES[0];

export default function StandingsPage() {
  return (
    <Container className="py-10">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Standings", href: "/standings" },
        ]}
      />
      <div className="mt-3">
        <PageHeader
          title="Standings"
          description="Full league tables with Champions League and relegation zones highlighted."
        />
      </div>
      <LeagueTabs activeSlug={DEFAULT.slug} />
      <Suspense fallback={<StandingsTableSkeleton />}>
        <LeagueStandingsView leagueId={DEFAULT.id} leagueName={DEFAULT.name} />
      </Suspense>
    </Container>
  );
}
