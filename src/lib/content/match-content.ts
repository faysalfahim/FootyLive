/**
 * Server-side match editorial generator.
 *
 * Produces a short, natural-reading preview (before/while a match is played) or
 * recap (after full time) from the structured fixture data. Editors can override
 * any match with hand-written prose in `src/content/match-notes.ts`, which always
 * wins. The generated text is intentionally varied (seeded by fixture id) so it
 * reads like editorial rather than a single repeated template.
 *
 * Only facts present in the fixture are used (teams, competition, round, kickoff,
 * venue, status, score) — we never invent stats we don't have.
 */

import "server-only";
import type { Fixture } from "@/lib/api";
import { getStatusKind, isFinishedKind, isLiveKind } from "@/lib/match-status";
import { formatDate, formatKickoffTime } from "@/lib/utils";
import { MATCH_NOTES } from "@/content/match-notes";

export interface MatchEditorial {
  kind: "preview" | "live" | "recap";
  heading: string;
  paragraphs: string[];
  /** True when an editor-authored override from match-notes was used. */
  authored: boolean;
}

/** Deterministic pick so SSR output is stable (and cache-friendly). */
function pick<T>(options: readonly T[], seed: number): T {
  return options[seed % options.length];
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function venuePhrase(fixture: Fixture): string {
  const name = fixture.venue?.name;
  if (!name) return "";
  return fixture.venue?.city ? ` at ${name} in ${fixture.venue.city}` : ` at ${name}`;
}

function competition(fixture: Fixture): string {
  const round = fixture.league.round ? ` (${fixture.league.round})` : "";
  return `${fixture.league.name}${round}`;
}

function generatePreview(fixture: Fixture): string[] {
  const seed = fixture.id;
  const verb = pick(["host", "welcome", "go head-to-head with"], seed);
  const home = fixture.home.name;
  const away = fixture.away.name;
  const when = `${formatDate(fixture.date)}, with kick-off at ${formatKickoffTime(fixture.date)}`;

  const opener =
    verb === "go head-to-head with"
      ? `${home} go head-to-head with ${away}${venuePhrase(fixture)} on ${when}.`
      : `${home} ${verb} ${away}${venuePhrase(fixture)} on ${when}.`;

  const angle = pick(
    [
      `It is one of the standout fixtures in ${competition(fixture)}, and both sides will fancy their chances of taking the points.`,
      `This ${competition(fixture)} meeting promises plenty of intrigue, with each team carrying its own ambitions into the game.`,
      `There is plenty riding on this ${competition(fixture)} encounter for both camps.`,
    ],
    seed,
  );

  return [
    opener,
    `${angle} We'll have the live score and key moments here as soon as the match gets under way.`,
  ];
}

function generateLive(fixture: Fixture): string[] {
  const hg = fixture.home.goals ?? 0;
  const ag = fixture.away.goals ?? 0;
  const minute = fixture.status.elapsed != null ? `, ${fixture.status.elapsed} minutes in` : "";
  return [
    `${fixture.home.name} are hosting ${fixture.away.name} in ${competition(fixture)}${minute}.`,
    `The score is currently ${hg}–${ag}. Follow the live scoreboard above for the latest as the match unfolds.`,
  ];
}

function generateRecap(fixture: Fixture): string[] {
  const seed = fixture.id;
  const home = fixture.home.name;
  const away = fixture.away.name;
  const hg = fixture.home.goals ?? 0;
  const ag = fixture.away.goals ?? 0;
  const where = venuePhrase(fixture);

  let opener: string;
  if (hg > ag) {
    const verb = pick(["saw off", "got the better of", "beat", "edged"], seed);
    opener = `${home} ${verb} ${away} ${hg}–${ag}${where} in ${competition(fixture)}.`;
  } else if (ag > hg) {
    const verb = pick(["came away with a", "claimed a", "sealed a"], seed);
    opener = `${away} ${verb} ${ag}–${hg} win away to ${home}${where} in ${competition(fixture)}.`;
  } else {
    const verb = pick(["played out", "shared", "had to settle for"], seed);
    opener = `${home} and ${away} ${verb} a ${hg}–${ag} draw${where} in ${competition(fixture)}.`;
  }

  const closer = pick(
    [
      "Both sides will take plenty from a contest that delivered right up to the final whistle.",
      "It was a result that will shape the run of fixtures to come for both teams.",
      "Attention now turns to what comes next for each side in the campaign.",
    ],
    seed,
  );

  return [opener, closer];
}

export function getMatchEditorial(fixture: Fixture): MatchEditorial {
  const kind = getStatusKind(fixture.status.short);
  const note = MATCH_NOTES[fixture.id];

  if (isFinishedKind(kind)) {
    if (note?.recap)
      return {
        kind: "recap",
        heading: "Match report",
        paragraphs: splitParagraphs(note.recap),
        authored: true,
      };
    return {
      kind: "recap",
      heading: "Match report",
      paragraphs: generateRecap(fixture),
      authored: false,
    };
  }

  const live = isLiveKind(kind);
  const heading = live ? "Match update" : "Match preview";

  if (note?.preview) {
    return {
      kind: live ? "live" : "preview",
      heading,
      paragraphs: splitParagraphs(note.preview),
      authored: true,
    };
  }
  return {
    kind: live ? "live" : "preview",
    heading,
    paragraphs: live ? generateLive(fixture) : generatePreview(fixture),
    authored: false,
  };
}
