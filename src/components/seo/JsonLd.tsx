/**
 * Renders a JSON-LD <script> server-side. Accepts a single schema node or an
 * array (wrapped in an `@graph`). It prunes empty/invalid fields and renders
 * nothing if the result would be empty — so we never ship invalid schema.
 *
 * `<` is escaped to `<` to prevent the JSON from prematurely closing the
 * <script> tag (XSS-safe even though our data is trusted).
 */

import { prune, type JsonLdNode } from "@/lib/seo/structured-data";

const CONTEXT = "https://schema.org";

export function JsonLd({ schema }: { schema: JsonLdNode | JsonLdNode[] }) {
  const body = Array.isArray(schema)
    ? {
        "@context": CONTEXT,
        "@graph": schema.map((n) => prune(n)).filter((n) => Object.keys(n).length > 0),
      }
    : { "@context": CONTEXT, ...prune(schema) };

  // Bail if there's nothing meaningful beyond @context.
  const meaningfulKeys = Object.keys(body).filter((k) => k !== "@context");
  if (meaningfulKeys.length === 0) return null;
  if (Array.isArray(schema) && (body as { "@graph": unknown[] })["@graph"].length === 0)
    return null;

  const json = JSON.stringify(body).replace(/</g, "\\u003c");

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
