/**
 * Accessible breadcrumb trail that also emits matching BreadcrumbList JSON-LD
 * from the same data — one source of truth for the visible nav and the schema.
 * Doubles as internal linking (Home ↔ section ↔ detail).
 */

import Link from "next/link";
import { getSiteUrl } from "@/config";
import { breadcrumbSchema } from "@/lib/seo/structured-data";
import { JsonLd } from "./JsonLd";

export interface Crumb {
  name: string;
  /** App path beginning with "/". The last crumb is the current page. */
  href: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const base = getSiteUrl();

  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-1.5">
              {i > 0 && (
                <span aria-hidden className="text-zinc-300 dark:text-zinc-600">
                  /
                </span>
              )}
              {isLast ? (
                <span aria-current="page" className="text-zinc-700 dark:text-zinc-300">
                  {item.name}
                </span>
              ) : (
                <Link href={item.href} className="hover:text-zinc-900 dark:hover:text-zinc-100">
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      <JsonLd
        schema={breadcrumbSchema(
          items.map((it) => ({ name: it.name, url: `${base}${it.href === "/" ? "" : it.href}` })),
        )}
      />
    </nav>
  );
}
