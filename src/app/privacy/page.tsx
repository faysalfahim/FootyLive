/**
 * /privacy — Privacy Policy. Required by ad networks (AdSense) and GDPR/CCPA.
 *
 * This is a clear starting template — review with a professional and replace the
 * contact email + specifics before relying on it in production.
 */

import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { siteConfig } from "@/config";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: `How ${siteConfig.name} uses cookies and data, including third-party advertising and your privacy rights.`,
  path: "/privacy",
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  const updated = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Container className="py-10">
      <PageHeader
        title="Privacy Policy"
        description={`How ${siteConfig.name} handles cookies, data and advertising.`}
      />
      <p className="mt-4 text-xs text-zinc-400 dark:text-zinc-600">Last updated: {updated}</p>

      <Section title="Overview">
        <p>
          {siteConfig.name} provides football scores, standings, transfers and aggregated news
          headlines. This policy explains what data is collected when you visit and how it is used.
        </p>
      </Section>

      <Section title="Cookies & consent">
        <p>
          We store a small cookie to remember your cookie-consent choice. Advertising and analytics
          providers may set additional cookies. You can accept or reject non-essential cookies via
          the banner shown on your first visit; until you accept, ads are requested as
          non-personalized.
        </p>
      </Section>

      <Section title="Advertising">
        <p>
          We display ads to keep the site free. We may use third-party ad networks such as Google
          AdSense, which use cookies and similar technologies to serve ads based on your prior
          visits to this and other websites. Google’s use of advertising cookies enables it and its
          partners to serve ads to you based on your activity.
        </p>
        <p>
          You can opt out of personalized advertising by visiting Google’s Ads Settings, and learn
          about further options at{" "}
          <a
            href="https://www.aboutads.info"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-emerald-700 underline dark:text-emerald-400"
          >
            aboutads.info
          </a>
          .
        </p>
      </Section>

      <Section title="Third-party content & links">
        <p>
          News headlines link out to their original publishers, who operate under their own privacy
          policies. Team and competition data is provided by third-party sports data APIs.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          Depending on your location (e.g. the EU/UK under GDPR, or California under CCPA), you may
          have rights to access, correct or delete your personal data, and to object to or restrict
          certain processing. To exercise these rights, contact us using the details below.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about this policy? Email{" "}
          <span className="text-zinc-800 dark:text-zinc-200">privacy@example.com</span> (replace
          with your real contact address before launch).
        </p>
      </Section>
    </Container>
  );
}
