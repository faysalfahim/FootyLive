/**
 * GET /api/transfers?team={id}
 *
 * Recent transfers for a team. The vendor requires a `team` (or `player`)
 * parameter, so `team` is required here. Backed by the cached `getTransfers()`
 * (12h TTL).
 */

import { getTransfers } from "@/lib/api";
import { REVALIDATE } from "@/config/refresh";
import { ok, badRequest } from "@/lib/http";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const team = Number(searchParams.get("team"));

  if (!Number.isInteger(team) || team <= 0) {
    return badRequest("`team` query param (numeric team id) is required");
  }

  const data = await getTransfers(team);
  return ok(data, REVALIDATE.transfers);
}
