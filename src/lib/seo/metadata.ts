/**
 * Central builder for per-route Metadata, so every page emits a consistent,
 * complete set of SEO tags (title, description, canonical, Open Graph, Twitter)
 * with defaults pulled from siteConfig.
 *
 * Usage:
 *   export const metadata = buildMetadata({ title: "Live Scores", description, path: "/scores" });
 *   // or inside generateMetadata() for dynamic routes.
 *
 * The root layout supplies `metadataBase` + a title template, so:
 *   - `title` here is the page-specific part; the layout appends "· <site>".
 *   - `alternates.canonical` is a *relative* path; Next resolves it absolutely.
 */

import type { Metadata } from "next";
import { siteConfig, getSiteUrl } from "@/config";

export interface BuildMetadataArgs {
  /** Page title without the site suffix (e.g. "Live Scores"). */
  title: string;
  /** Unique meta description (~150–160 chars ideally). */
  description: string;
  /** Canonical path beginning with "/" (e.g. "/league/premier-league"). */
  path?: string;
  /** Open Graph type. */
  ogType?: "website" | "article";
  /** Set false for not-found / non-indexable pages. */
  index?: boolean;
  /** When true, use `title` verbatim (no "· <site>" template) — e.g. the home page. */
  titleAbsolute?: boolean;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  ogType = "website",
  index = true,
  titleAbsolute = false,
}: BuildMetadataArgs): Metadata {
  const siteUrl = getSiteUrl();
  const absoluteUrl = `${siteUrl}${path === "/" ? "" : path}`;
  // OG/Twitter titles can't use the layout template, so build the full string.
  const ogTitle = titleAbsolute ? title : `${title} · ${siteConfig.name}`;

  return {
    title: titleAbsolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: ogType,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      title: ogTitle,
      description,
      url: absoluteUrl,
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      site: siteConfig.social.twitter,
      title: ogTitle,
      description,
      images: [siteConfig.ogImage],
    },
    ...(index ? {} : { robots: { index: false, follow: false } }),
  };
}
