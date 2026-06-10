/**
 * Global 404 page, rendered by `notFound()` and unmatched routes.
 */

import Link from "next/link";
import { Container } from "@/components/Container";
import { siteConfig } from "@/config";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-zinc-600 dark:text-zinc-400">
        The page you’re looking for doesn’t exist or has moved. Try one of these instead:
      </p>

      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {siteConfig.nav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:border-emerald-500 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-zinc-50"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/"
        className="mt-6 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Back home
      </Link>
    </Container>
  );
}
