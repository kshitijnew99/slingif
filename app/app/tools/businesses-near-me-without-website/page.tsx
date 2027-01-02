import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { NearMeFinderDemo } from "@/components/marketing/NearMeFinderDemo";
import { PageArt } from "@/components/marketing/PageArt";
import { SeoBreadcrumbs, SeoCtaBanner, SeoFaqSection, SeoStructuredData } from "@/components/marketing/SeoPageBlocks";

const FAQ = [
  {
    q: "How do I find businesses without websites near me?",
    a: "Pick one local area—such as a neighbourhood rather than an entire metro—and filter Google Maps listings where the website field is empty or points only to a social profile. In the signed-in workspace you run that live; here you can test the exact filter and scoring on our seeded Bandra dentist demo.",
  },
  {
    q: "Is the list on this page live Google Maps data?",
    a: "No. Every listing shown in this tool preview is clearly labelled sample demo data from Bandra, Mumbai so you can evaluate the audit, 0–100 ranking, and WhatsApp draft without configuring API keys.",
  },
  {
    q: "Why does the scorer look at reviews as well as missing websites?",
    a: "A business without a website and 80+ real customer reviews already converts walk-ins and calls, making it a much stronger web design prospect than a brand-new listing with zero reviews.",
  },
] as const;

const BREADCRUMBS = [
  { name: "Home", path: "/" },
  { name: "Free tools", path: "/tools" },
  { name: "Businesses without websites near me", path: "/tools/businesses-near-me-without-website" },
] as const;

export const metadata = pageMeta(
  "Businesses without websites near me",
  "Filter local businesses without websites, inspect the website gap audit, check the 0–100 prospect rank, and preview a WhatsApp first message on seeded Bandra sample data.",
  "/tools/businesses-near-me-without-website",
  {
    englishOnly: true,
    keywords: [
      "businesses without websites near me",
      "businesses near me without website",
      "website leads finder",
      "business without website",
    ],
  },
);

export default function NearMeFinderPage() {
  return (
    <PublicShell bgClassName="bg-white">
      <SeoStructuredData breadcrumbs={BREADCRUMBS} faq={FAQ} />
      <main>
      <div className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6">
        <SeoBreadcrumbs items={BREADCRUMBS} />
        <h1 className="font-display text-4xl text-[var(--ink)]">Businesses without websites near me</h1>
        <p className="mt-3 max-w-2xl text-[var(--body)]">
          Search and filter our read-only Bandra dentist sample run by missing website or weak site, review the biggest-gap audit, and inspect the drafted WhatsApp pitch. Looking for the full workflow? See{" "}
          <Link href="/small-business-lead-generation" className="font-semibold text-[var(--blue)] hover:underline">
            small business lead generation
          </Link>{" "}
          or{" "}
          <Link href="/playbooks/how-to-find-businesses-without-websites" className="font-semibold text-[var(--blue)] hover:underline">
            how to find businesses without websites
          </Link>
          .
        </p>

        <div className="mx-auto max-w-3xl">
          <PageArt src="/brand/page-near-me-finder.webp" width={1920} height={1280} priority alt="A magnifying glass and slingshot scanning neighbourhood shops with missing or broken websites" />
        </div>

        <div className="mt-8">
          <NearMeFinderDemo />
        </div>

        <div className="mx-auto max-w-3xl">
          <SeoFaqSection items={FAQ} />
          <SeoCtaBanner
            heading="Run this pipeline on your own city"
            body="Sign up to enter your target niche and neighbourhood, pull public listings, score gaps, and draft outreach you send yourself."
            links={[
              { href: "/tools", label: "All free tools" },
              { href: "/local-business-leads", label: "Local business leads" },
            ]}
          />
        </div>
      </div>
      </main>
    </PublicShell>
  );
}
