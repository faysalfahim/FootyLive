/**
 * Editor-authored match notes — your original writing.
 *
 * OPTIONAL hand-written overrides keyed by API-Football **fixture id**. Anything
 * here takes priority over the auto-generated editorial in
 * `src/lib/content/match-content.ts`, so this is where you turn a templated
 * summary into genuine, original journalism for a big match.
 *
 * Original written content is the single biggest lever for both SEO and ad-
 * network (AdSense) approval — see monetization.md. Add as many as you like:
 *
 *   export const MATCH_NOTES: Record<number, MatchNote> = {
 *     1035041: {
 *       preview:
 *         "First paragraph of your own preview...\n\nSecond paragraph...",
 *       recap:
 *         "Your full-time match report...",
 *     },
 *   };
 *
 * Paragraphs are separated by a blank line (`\n\n`).
 */

export interface MatchNote {
  /** Shown before kickoff and while the match is live (if no recap exists). */
  preview?: string;
  /** Shown after full time. */
  recap?: string;
}

export const MATCH_NOTES: Record<number, MatchNote> = {
  // Example (delete or replace):
  // 1035041: {
  //   preview:
  //     "Old Trafford braces for a heavyweight clash as United welcome Liverpool...",
  //   recap:
  //     "A breathless afternoon at Old Trafford ended honours even...",
  // },
};
