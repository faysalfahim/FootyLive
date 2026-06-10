/**
 * /scores — live & by-day football scores.
 *
 * Server Component: renders the selected day's fixtures on the server (cached,
 * SEO-friendly, fast first paint), then <LiveScoreBoard> hydrates and — for
 * today only — polls our internal /api/scores/live route to keep scores live.
 * The `?date=` param drives the day; the board is keyed by it so switching days
 * cleanly resets client state.
 */

import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { DateSwitcher } from "@/components/scores/DateSwitcher";
import { LiveScoreBoard } from "@/components/scores/LiveScoreBoard";
import { getFixturesByDate } from "@/lib/api";
import { isValidISODate, todayISO } from "@/lib/utils";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Live Scores",
  description:
    "Live football scores and results from the Premier League, La Liga, Serie A, Bundesliga, Ligue 1 and the Champions League — updated in real time.",
  path: "/scores",
});

interface PageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function ScoresPage({ searchParams }: PageProps) {
  const { date } = await searchParams;
  const today = todayISO();
  const selected = date && isValidISODate(date) ? date : today;
  const isToday = selected === today;

  const fixtures = await getFixturesByDate(selected);

  return (
    <Container className="py-10">
      <PageHeader
        title="Live Scores"
        description="Real-time scores and results from the world's top leagues."
      />
      <DateSwitcher selected={selected} today={today} />
      <LiveScoreBoard key={selected} initialFixtures={fixtures} isToday={isToday} />
    </Container>
  );
}
