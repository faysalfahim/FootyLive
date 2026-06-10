/**
 * GET /api/fixtures/[id]
 *
 * A single fixture's detail. Returns `{ data: null }` (200) when the fixture
 * isn't found or upstream is degraded — the page renders an empty state rather
 * than erroring. `params` is async in the App Router and must be awaited.
 */

import { getFixtureById } from "@/lib/api";
import { REVALIDATE } from "@/config/refresh";
import { ok, badRequest } from "@/lib/http";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const fixtureId = Number(id);

  if (!Number.isInteger(fixtureId) || fixtureId <= 0) {
    return badRequest("`id` must be a positive integer");
  }

  const data = await getFixtureById(fixtureId);
  return ok(data, REVALIDATE.fixtureById);
}
