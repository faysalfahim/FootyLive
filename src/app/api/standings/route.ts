/**
 * GET /api/standings?league={id}&season={year}
 *
 * League table for a competition + season. Backed by the cached `getStandings()`
 * (6h TTL — tables only move when matches finish).
 */

import { getStandings } from "@/lib/api";
import { REVALIDATE } from "@/config/refresh";
import { ok, badRequest } from "@/lib/http";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const league = Number(searchParams.get("league"));
  const season = Number(searchParams.get("season"));

  if (!Number.isInteger(league) || league <= 0) {
    return badRequest("`league` query param (numeric league id) is required");
  }
  if (!Number.isInteger(season) || season < 2000) {
    return badRequest("`season` query param (e.g. 2025) is required");
  }

  const data = await getStandings(league, season);
  return ok(data, REVALIDATE.standings);
}
