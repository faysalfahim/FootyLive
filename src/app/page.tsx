/**
 * Home page. Phase 1 placeholder hero that links into the core sections.
 * Replaced with live featured scores / news once the data layer is wired up.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { siteConfig, adSlots } from "@/config";
import { AdSlot } from "@/components/ads/AdSlot";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  path: "/",
  titleAbsolute: true,
});

export default function Home() {
  return (
    <Container className="py-16 sm:py-24">
      <section className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
          {siteConfig.tagline}
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
          {siteConfig.name}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          {siteConfig.description}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/scores"
            className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
          >
            View Live Scores
          </Link>
          <Link
            href="/standings"
            className="rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            League Standings
          </Link>
        </div>
      </section>

      {/* Between-content rectangle. */}
      <AdSlot format="rectangle" slotId={adSlots.rectangle} className="mt-12" />

      {/* Quick links into each section. */}
      <ul className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
        {siteConfig.nav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block rounded-lg border border-zinc-200 p-4 text-center text-sm font-medium text-zinc-700 transition-colors hover:border-emerald-500 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:text-zinc-50"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
