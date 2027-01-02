import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { PageArt } from "@/components/marketing/PageArt";
import { SeoBreadcrumbs, SeoCtaBanner, SeoFaqSection, SeoStructuredData } from "@/components/marketing/SeoPageBlocks";

const FAQ = [
  {
    q: "What counts as strong local business leads for web design?",
    a: "Local businesses without websites—or businesses stuck on slow, non-HTTPS free links—that already have strong Google Maps ratings, active customer reviews, and a direct phone or WhatsApp number.",
  },
  {
    q: "How do I filter businesses without a website in my area?",
    a: "Keep your search tied to one neighbourhood (such as Bandra, Mumbai rather than an entire metro) and 12–25 listings at a time. That keeps the audit actionable and lets you reference real local context in your first note.",
  },
  {
    q: "Does Slingif send messages automatically to these leads?",
    a: "Never. Slingif drafts the WhatsApp, email, or Instagram note from the listing and audit gap. You review, replace your demo link, and click send yourself.",
  },
] as const;

const BREADCRUMBS = [
  { name: "Home", path: "/" },
  { name: "Local business leads", path: "/local-business-leads" },
] as const;

export const metadata = pageMeta(
  "Local business leads — businesses without websites",
  "Find and qualify local business leads with missing or weak websites. Audit gaps, rank prospects 0–100, and draft demo-first outreach.",
  "/local-business-leads",
  {
    englishOnly: true,
    keywords: [
      "local business leads",
      "local businesses without websites",
      "businesses without a website",
      "web design leads",
      "no website leads",
    ],
  },
);

export default function LocalBusinessLeadsPage() {
  return (
    <PublicShell bgClassName="bg-white">
      <SeoStructuredData breadcrumbs={BREADCRUMBS} faq={FAQ} />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <SeoBreadcrumbs items={BREADCRUMBS} />
        <h1 className="font-display text-4xl text-[var(--ink)]">Local business leads</h1>
        <p className="mt-4">
          High-converting local business leads rarely look like random cold lists. The best prospects for freelance web designers are established shops in one neighbourhood that already earn trust on Google Maps, yet still show up as{" "}
          <Link href="/tools/businesses-near-me-without-website" className="font-semibold text-[var(--blue)] hover:underline">
            businesses without websites near you
          </Link>{" "}
          or rely on broken placeholder links.
        </p>
        <PageArt src="/brand/page-local-business-leads.webp" width={1920} height={1280} priority alt="Ranked local shops from dentists to cafes beside a map pin and website preview" />

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Qualifying local businesses without websites</h2>
        <p className="mt-3">
          Rather than treating every search result equally, Slingif runs separate Audit and Ranking passes. Audit checks whether a site exists, flags missing HTTPS or slow loads, and outputs one plain-language biggest gap. Ranking then scores each lead from 0 to 100 using the website gap, review volume, star rating, contact channels, and local niche fit.
        </p>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Why businesses without a website reply to demo-first notes</h2>
        <p className="mt-3">
          Local owners receive dozens of generic &ldquo;we build SEO websites&rdquo; messages every month. When you target businesses without a website using their real rating, review count, and one specific gap—and send a live 30-second preview before quoting your one-time build price—your message reads like personal research rather than a template blast.
        </p>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Explore guides and niche workflows</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <Link href="/small-business-lead-generation" className="font-semibold text-[var(--blue)] hover:underline">
              Small business lead generation pipeline
            </Link>
          </li>
          <li>
            <Link href="/without-website/restaurants" className="font-semibold text-[var(--blue)] hover:underline">
              Restaurants without websites — leads for web designers
            </Link>
          </li>
          <li>
            <Link href="/playbooks/how-to-get-web-design-clients" className="font-semibold text-[var(--blue)] hover:underline">
              How to get web design clients with a demo-first pitch
            </Link>
          </li>
        </ul>

        <SeoFaqSection items={FAQ} />

        <SeoCtaBanner
          heading="See ranked local leads in the seeded demo"
          body="Open the Bandra dentist walkthrough or filter the sample finder tool before creating a free account."
          links={[
            { href: "/tools/businesses-near-me-without-website", label: "Open near-me sample tool" },
            { href: "/playbooks/how-to-find-businesses-without-websites", label: "Read the playbook" },
          ]}
        />
      </article>
      </main>
    </PublicShell>
  );
}
