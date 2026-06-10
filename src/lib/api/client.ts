/**
 * Server-only HTTP client for API-Football (api-sports.io v3).
 *
 * The `import "server-only"` below makes this module a build error if it is ever
 * imported into a Client Component, so the API key can NEVER reach the browser.
 * This is the single place that knows the base URL, auth header, timeout and
 * error handling — every data function builds on `apiFetch`, and the browser
 * only ever talks to OUR internal route handlers, never api-sports.io directly.
 */

import "server-only";
import type { ApiEnvelope } from "./types";

/** Direct api-sports.io base; overridable for RapidAPI proxying or tests. */
const DEFAULT_BASE_URL = "https://v3.football.api-sports.io";

/** Abort a hung upstream request rather than holding a serverless invocation. */
const TIMEOUT_MS = 10_000;

/** Typed error so callers can branch on `status` (e.g. 429 = quota) for degradation. */
export class ApiFootballError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly detail?: unknown,
  ) {
    super(message);
    this.name = "ApiFootballError";
  }
}

/** Query params; `undefined`/`null` values are dropped. */
export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export interface ApiFetchOptions {
  /**
   * Seconds to keep the response in the Next.js Data Cache (shared across all
   * visitors + instances). Omit to leave caching to an outer `unstable_cache`.
   */
  revalidate?: number;
  /** Cache tags for on-demand `revalidateTag` invalidation. */
  tags?: string[];
}

/** Read + validate server-side config lazily, so a missing key only errors on use. */
function getConfig(): { baseUrl: string; apiKey: string } {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    throw new ApiFootballError(0, "API_FOOTBALL_KEY is not set (server env). See .env.example.");
  }
  const baseUrl = (process.env.API_FOOTBALL_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, "");
  return { baseUrl, apiKey };
}

function buildUrl(baseUrl: string, path: string, params: QueryParams): string {
  const url = new URL(`${baseUrl}/${path.replace(/^\//, "")}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

/** api-sports reports failures in `errors` as a non-empty object map. */
function extractApiErrors(errors: ApiEnvelope<unknown>["errors"]): string | null {
  if (Array.isArray(errors)) return errors.length ? errors.join("; ") : null;
  const entries = Object.entries(errors);
  return entries.length ? entries.map(([k, v]) => `${k}: ${v}`).join("; ") : null;
}

/**
 * Perform a GET against API-Football and return the typed `response` array.
 *
 * Throws `ApiFootballError` on: missing config, network/timeout, non-2xx HTTP,
 * or an api-level error in the envelope (including quota exhaustion). Callers in
 * football.ts catch these to degrade gracefully — see `withFallback`.
 *
 * @typeParam TItem - the raw item type of `envelope.response[]`.
 */
export async function apiFetch<TItem>(
  path: string,
  params: QueryParams = {},
  options: ApiFetchOptions = {},
): Promise<TItem[]> {
  const { baseUrl, apiKey } = getConfig();
  const url = buildUrl(baseUrl, path, params);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(url, {
      method: "GET",
      headers: {
        // Direct api-sports.io auth header (RapidAPI would use x-rapidapi-key).
        "x-apisports-key": apiKey,
        Accept: "application/json",
      },
      signal: controller.signal,
      // Opt into the shared Data Cache when a revalidate window is given.
      next:
        options.revalidate !== undefined
          ? { revalidate: options.revalidate, tags: options.tags }
          : undefined,
    });
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    throw new ApiFootballError(
      0,
      aborted
        ? `Request to ${path} timed out after ${TIMEOUT_MS}ms`
        : `Network error calling ${path}`,
      err,
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    throw new ApiFootballError(
      res.status,
      `API-Football ${res.status} on ${path}: ${res.statusText}`,
    );
  }

  const json = (await res.json()) as ApiEnvelope<TItem>;

  const apiError = extractApiErrors(json.errors);
  if (apiError) {
    // 429-style quota messages arrive here with a 200 status, so surface them.
    throw new ApiFootballError(
      res.status,
      `API-Football error on ${path}: ${apiError}`,
      json.errors,
    );
  }

  return json.response ?? [];
}
