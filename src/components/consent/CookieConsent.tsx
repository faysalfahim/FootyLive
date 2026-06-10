/**
 * Lightweight cookie-consent banner. Fixed to the bottom (position:fixed → it
 * overlays content and causes NO layout shift). Shows only until the visitor
 * makes a choice, which is stored via lib/consent. Links to the Privacy Policy.
 *
 * Reads the consent store via useSyncExternalStore (the React-blessed way to
 * read external state) — no setState-in-effect, no hydration mismatch. The
 * banner hides as soon as a choice is stored (the store notifies this tab).
 */

"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  getStoredConsent,
  setStoredConsent,
  subscribeConsent,
  type ConsentValue,
} from "@/lib/consent";

export function CookieConsent() {
  const consent = useSyncExternalStore(subscribeConsent, getStoredConsent, () => null);

  if (consent !== null) return null;

  const choose = (value: ConsentValue) => setStoredConsent(value);

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      aria-live="polite"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 dark:border-zinc-800 dark:bg-zinc-950/95"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          We use cookies for analytics and to show ads that keep this site free. See our{" "}
          <Link
            href="/privacy"
            className="font-medium text-emerald-700 underline dark:text-emerald-400"
          >
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("rejected")}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
