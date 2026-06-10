/**
 * Site footer: primary nav echo, social links and legal line.
 * Server component — purely presentational, reads from `siteConfig`.
 */

import Link from "next/link";
import { siteConfig } from "@/config";
import { Container } from "./Container";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <Container className="flex flex-col gap-6 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <p className="font-semibold text-zinc-900 dark:text-zinc-50">{siteConfig.name}</p>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{siteConfig.description}</p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/privacy"
                className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                Privacy Policy
              </Link>
            </li>
          </ul>
        </nav>
      </Container>

      <div className="border-t border-zinc-200 dark:border-zinc-800">
        <Container className="flex flex-col items-center justify-between gap-2 py-4 text-xs text-zinc-500 sm:flex-row dark:text-zinc-500">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a
              href={siteConfig.social.twitterUrl}
              className="hover:text-zinc-900 dark:hover:text-zinc-50"
              rel="noopener noreferrer"
              target="_blank"
            >
              {siteConfig.social.twitter}
            </a>
            <a
              href={siteConfig.social.github}
              className="hover:text-zinc-900 dark:hover:text-zinc-50"
              rel="noopener noreferrer"
              target="_blank"
            >
              GitHub
            </a>
          </div>
        </Container>
      </div>
    </footer>
  );
}
