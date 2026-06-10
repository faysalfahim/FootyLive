/**
 * GET /api/fixtures?date=YYYY-MM-DD
 *
 * Fixtures/results for a given day. Defaults to today (UTC) when `date` is
 * omitted. Backed by the cached `getFixturesByDate()`.
 */

import { getFixturesByDate } from "@/lib/api";
import { REVALIDATE } from "@/config/refresh";
import { ok, badRequest } from "@/lib/http";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? new Date().toISOString().slice(0, 10);

  if (!DATE_RE.test(date)) {
    return badRequest("`date` must be in YYYY-MM-DD format");
  }

  const data = await getFixturesByDate(date);
  return ok(data, REVALIDATE.fixturesByDate);
}
