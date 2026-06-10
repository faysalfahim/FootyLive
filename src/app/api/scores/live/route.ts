/**
 * GET /api/scores/live
 *
 * The endpoint the client polls for the live scoreboard. It calls the cached
 * `getLiveFixtures()` so the browser hits OUR cache, never api-sports.io. With
 * the shared Data Cache, any number of polling clients collapses into at most
 * one upstream call per `liveFixtures` TTL window.
 */

import { getLiveFixtures } from "@/lib/api";
import { REVALIDATE } from "@/config/refresh";
import { ok } from "@/lib/http";

export async function GET() {
  const data = await getLiveFixtures(); // never throws — degrades to [] on error
  return ok(data, REVALIDATE.liveFixtures);
}
