/**
 * /match/[id] — single match detail (no lineups): score, status, league,
 * kickoff, venue + related fixtures. Fully server-rendered for SEO with rich
 * metadata and SportsEvent JSON-LD. `params` is async in the App Router.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { MatchScoreboard } from "@/components/scores/MatchScoreboard";
import { ScoreCard } from "@/components/scores/ScoreCard";
import { getFixtureById, getFixturesByDate } from "@/lib/api";
import type { Fixture } from "@/lib/api";
import { getStatusKind, isFinishedKind, isLiveKind } from "@/lib/match-status";
import { formatDate, formatKickoffTime } from "@/lib/utils";
import { getSiteUrl, getLeagueById, adSlots } from "@/config";
import { AdSlot } from "@/components/ads/AdSlot";
import { buildMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { sportsEventSchema } from "@/lib/seo/structured-data";
import { getMatchEditorial } from "@/lib/content/match-content";

interface PageProps {
  params: Promise<{ id: string }>;
}

function parseId(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function scoreOrTime(fixture: Fixture): string {
  const kind = getStatusKind(fixture.status.short);
  return isLiveKind(kind) || isFinishedKind(kind)
    ? `${fixture.home.goals ?? 0}-${fixture.away.goals ?? 0}`
    : formatKickoffTime(fixture.date);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const fixtureId = parseId(id);
  if (!fixtureId) {
    return buildMetadata({
      title: "Match not found",
      description: "",
      path: `/match/${id}`,
      index: false,
    });
  }

  const fixture = await getFixtureById(fixtureId);
  if (!fixture) {
    return buildMetadata({
      title: "Match not found",
      description: "",
      path: `/match/${fixtureId}`,
      index: false,
    });
  }

  const vs = `${fixture.home.name} vs ${fixture.away.name}`;
  const venue = fixture.venue?.name ? ` at ${fixture.venue.name}` : "";

  return buildMetadata({
    title: `${vs} ${scoreOrTime(fixture)}`,
    description: `${vs} — ${fixture.league.name}. ${fixture.status.long}${venue}. Live score, status, kickoff and match details.`,
    path: `/match/${fixtureId}`,
    ogType: "article",
  });
}

export default async function MatchPage({ params }: PageProps) {
  const { id } = await params;
  const fixtureId = parseId(id);
  if (!fixtureId) notFound();

  const fixture = await getFixtureById(fixtureId);
  if (!fixture) notFound();

  // Related = other fixtures in the same competition on the same day.
  const dateOnly = fixture.date.slice(0, 10);
  const sameDay = await getFixturesByDate(dateOnly);
  const related = sameDay
    .filter((f) => f.league.id === fixture.league.id && f.id !== fixture.id)
    .slice(0, 6);

  const venueText = fixture.venue?.name
    ? [fixture.venue.name, fixture.venue.city].filter(Boolean).join(", ")
    : null;

  // Internal link from this match to its league table, when we know the slug.
  const leagueSlug = getLeagueById(fixture.league.id)?.slug;

  const kind = getStatusKind(fixture.status.short);
  const hasScore = isLiveKind(kind) || isFinishedKind(kind);
  const h1 = `${fixture.home.name} ${hasScore ? `${fixture.home.goals ?? 0}-${fixture.away.goals ?? 0}` : "vs"} ${fixture.away.name} — ${fixture.league.name}`;
  const editorial = getMatchEditorial(fixture);

  return (
    <Container className="py-8">
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Scores", href: "/scores" },
          { name: `${fixture.home.name} v ${fixture.away.name}`, href: `/match/${fixtureId}` },
        ]}
      />

      {/* Single descriptive H1 (the scoreboard below shows it visually). */}
      <h1 className="sr-only">{h1}</h1>

      <div className="mt-3">
        <MatchScoreboard fixture={fixture} />
      </div>

      {/* Key facts */}
      <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-zinc-200 bg-zinc-200 text-sm sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-800">
        <div className="bg-white p-4 dark:bg-zinc-900">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">Competition</dt>
          <dd className="mt-1 text-zinc-900 dark:text-zinc-100">
            {leagueSlug ? (
              <Link
                href={`/league/${leagueSlug}`}
                className="text-emerald-700 hover:underline dark:text-emerald-400"
              >
                {fixture.league.name}
              </Link>
            ) : (
              fixture.league.name
            )}
          </dd>
        </div>
        <div className="bg-white p-4 dark:bg-zinc-900">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">Kickoff</dt>
          <dd className="mt-1 text-zinc-900 dark:text-zinc-100">
            <time dateTime={fixture.date}>
              {formatDate(fixture.date)}, {formatKickoffTime(fixture.date)}
            </time>
          </dd>
        </div>
        <div className="bg-white p-4 dark:bg-zinc-900">
          <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">Venue</dt>
          <dd className="mt-1 text-zinc-900 dark:text-zinc-100">{venueText ?? "—"}</dd>
        </div>
      </dl>

      {/* Original editorial: hand-written (match-notes) or generated from the
          fixture. Real prose lifts the page above aggregated data for SEO/ads. */}
      <section className="mt-8" aria-labelledby="editorial-heading">
        <h2
          id="editorial-heading"
          className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
        >
          {editorial.heading}
        </h2>
        <div className="mt-2 space-y-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          {editorial.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      {/* In-article unit between match facts and related fixtures. */}
      <AdSlot format="in-article" slotId={adSlots.inArticle} />

      {related.length > 0 && (
        <section className="mt-10" aria-labelledby="related-heading">
          <h2
            id="related-heading"
            className="text-lg font-semibold text-zinc-900 dark:text-zinc-50"
          >
            More in {fixture.league.name}
          </h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {related.map((f) => (
              <ScoreCard key={f.id} fixture={f} />
            ))}
          </div>
        </section>
      )}

      <JsonLd schema={sportsEventSchema(fixture, `${getSiteUrl()}/match/${fixtureId}`)} />
    </Container>
  );
}
