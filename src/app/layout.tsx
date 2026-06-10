/**
 * Root layout: global HTML shell, fonts, default SEO metadata and the
 * persistent header/footer chrome. Every route renders inside <main> here.
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { siteConfig, getSiteUrl, adSlots } from "@/config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Container } from "@/components/Container";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationSchema, websiteSchema } from "@/lib/seo/structured-data";
import { AdsScript } from "@/components/ads/AdsScript";
import { AdSlot } from "@/components/ads/AdSlot";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { Analytics } from "@vercel/analytics/next";

// next/font self-hosts the fonts (no render-blocking Google request) and we set
// display:swap so text paints immediately with a fallback — good for LCP/CLS.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

/**
 * Default, site-wide metadata. `metadataBase` lets every page emit absolute
 * canonical/OG URLs. Individual routes extend this via their own `metadata`
 * export; the `%s` title template keeps page titles consistent.
 */
export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: getSiteUrl(),
    locale: siteConfig.locale,
    images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
  },
  twitter: {
    card: "summary_large_image",
    site: siteConfig.social.twitter,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        {/* Site-wide Organization + WebSite structured data (rendered once). */}
        <JsonLd schema={[organizationSchema(getSiteUrl()), websiteSchema(getSiteUrl())]} />
        {/* Ad network loader (afterInteractive; no-op when env id is absent). */}
        <AdsScript />
        <Header />
        {/* Leaderboard below the header — reserved height, so no CLS. */}
        <Container className="pt-4">
          <AdSlot format="leaderboard" slotId={adSlots.leaderboard} />
        </Container>
        <main className="flex-1">{children}</main>
        <Footer />
        <CookieConsent />
        {/* Vercel Web Analytics — privacy-friendly, no cookies. Collects only
            once enabled in the Vercel dashboard; harmless no-op otherwise. */}
        <Analytics />
      </body>
    </html>
  );
}
