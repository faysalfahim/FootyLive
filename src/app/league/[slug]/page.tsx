/**
 * /league/[slug] — a single competition's table.
 *
 * Server-rendered for SEO. Validates the slug against our league catalogue
 * (404 on unknown), pre-renders known slugs, and streams the table via
 * <Suspense>. `params` is async in the App Router.
 */

import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { LeagueTabs } from "@/components/standings/LeagueTabs";
import { LeagueStandingsView } from "@/components/standings/LeagueStandingsView";
import { StandingsTableSkeleton } from "@/components/standings/StandingsTableSkeleton";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { LEAGUES, getLeagueBySlug } from "@/config";
import { buildMetadata } from "@/lib/seo/metadata";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** Pre-render the known league slugs at build time. */
export function generateStaticParams() {
  return LEAGUES.map((league) => ({ slug: league.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const league = getLeagueBySlug(slug);
  if (!league)
    return buildMetadata({
      title: "League not found",
      description: "",
      path: `/league/${slug}`,
      index: false,
    });

  return buildMetadata({
    title: `${league.name} Table`,
    description: `${league.name} (${league.country}) standings — position, played, won, drawn, lost, goal difference and points, with European and relegation zones.`,
    path: `/league/${league.slug}`,
  });
}

export default async function LeaguePage({ params }: PageProps) {
  const { slug } = await params;
  const league = getLeagueBySlug(slug);
  if (!league) notFound();

  return (
    <Container className="py-10">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Standings", href: "/standings" },
          { name: league.name, href: `/league/${league.slug}` },
        ]}
      />
      <div className="mt-3">
        <PageHeader
          title={`${league.name} Table`}
          description={`${league.country} · League standings`}
        />
      </div>
      <LeagueTabs activeSlug={league.slug} />
      <Suspense fallback={<StandingsTableSkeleton />}>
        <LeagueStandingsView leagueId={league.id} leagueName={league.name} />
      </Suspense>
    </Container>
  );
}
