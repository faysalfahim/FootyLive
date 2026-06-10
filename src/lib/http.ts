/**
 * Helpers for our internal `/api/*` route handlers.
 *
 * `ok()` wraps normalized data in a small, consistent envelope and sets a
 * `Cache-Control` header so Vercel's CDN can also cache the response per-URL —
 * a second cache layer in front of the shared Data Cache, further shrinking how
 * often even our own function runs.
 */

import { NextResponse } from "next/server";

export interface ApiRouteEnvelope<T> {
  data: T;
  /** Server timestamp of when this response was produced. */
  updatedAt: string;
}

export function ok<T>(data: T, ttlSeconds: number): NextResponse<ApiRouteEnvelope<T>> {
  return NextResponse.json(
    { data, updatedAt: new Date().toISOString() },
    {
      headers: {
        // CDN caches for the TTL, then serves stale while it revalidates once.
        "Cache-Control": `public, s-maxage=${ttlSeconds}, stale-while-revalidate=${Math.round(ttlSeconds / 2)}`,
      },
    },
  );
}

export function badRequest(message: string): NextResponse<{ error: string }> {
  return NextResponse.json({ error: message }, { status: 400 });
}
