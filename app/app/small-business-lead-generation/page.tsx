import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { PageArt } from "@/components/marketing/PageArt";
import { SeoBreadcrumbs, SeoCtaBanner, SeoFaqSection, SeoStructuredData } from "@/components/marketing/SeoPageBlocks";

const FAQ = [
  {
    q: "How does small business lead generation work for web designers?",
    a: "You pick one niche and one locality, pull public Google Maps listings, check which businesses have no website or a slow one, rank the strongest reviews-plus-gap prospects first, generate a demo prompt, and draft a personal WhatsApp or email note.",
  },
  {
    q: "Why focus on a business without website instead of cold-pitching everyone?",
    a: "A business with 40–200+ Google reviews and no website already has customer trust, a phone number, and visible demand—so showing a 30-second demo page immediately illustrates a gap the owner can recognise.",
  },
  {
    q: "What makes Slingif different from a generic website leads finder?",
    a: "Instead of exporting a raw spreadsheet, Slingif separates Audit and Ranking, writes one biggest-gap sentence per listing, drafts a demo prompt for Lovable, Bolt, Claude Code, or Codex, and prepares editable WhatsApp, email, or Instagram outreach that you send manually.",
  },
  {
    q: "Are the monthly revenue figures on leads real measured revenue?",
    a: "No. Every figure (shown in your selected currency, or INR in the Bandra demo) is a sales estimate calculated from review count and whether a website exists—meant purely as a pitch conversation aid, never as audited revenue.",
  },
] as const;

const BREADCRUMBS = [
  { name: "Home", path: "/" },
  { name: "Small business lead generation", path: "/small-business-lead-generation" },
] as const;

export const metadata = pageMeta(
  "Small business lead generation for web designers",
  "Small business lead generation built for freelancers and agencies: find local businesses without websites, audit the gap, rank prospects, build a demo, and draft the WhatsApp pitch.",
  "/small-business-lead-generation",
  {
    englishOnly: true,
    keywords: [
      "small business lead generation",
      "no website leads",
      "website leads finder",
      "web design leads",
      "business without website",
    ],
  },
);

export default function SmallBusinessLeadGenerationPage() {
  return (
    <PublicShell bgClassName="bg-white">
      <SeoStructuredData breadcrumbs={BREADCRUMBS} faq={FAQ} />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <SeoBreadcrumbs items={BREADCRUMBS} />
        <h1 className="font-display text-4xl text-[var(--ink)]">Small business lead generation</h1>
        <p className="mt-4">
          Most web design freelancers waste hours copying Google Maps tabs into spreadsheets where every listing looks the same. Slingif turns local discovery into a focused five-step pipeline for finding{" "}
          <Link href="/local-business-leads" className="font-semibold text-[var(--blue)] hover:underline">
            local business leads
          </Link>{" "}
          that already have customer reviews but still lack a working website.
        </p>
        <PageArt src="/brand/page-small-business-lead-gen.webp" width={1920} height={1280} priority alt="A funnel filtering local businesses without websites while a slingshot launches a website demo" />

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Why no website leads convert faster for agencies and freelancers</h2>
        <p className="mt-3">
          When you pitch a business without a website that already has 4.5★+ ratings and dozens of reviews, you do not have to prove their market exists. You only show what customers see today—a phone number on a map with nowhere to check services, hours, or book on WhatsApp—beside a quick free demo.
        </p>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Five steps from search to a WhatsApp pitch</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5">
          <li>
            <strong>Find Lead:</strong> Choose a high-trust niche (dentists, salons, clinics,{" "}
            <Link href="/without-website/restaurants" className="font-semibold text-[var(--blue)] hover:underline">
              restaurants
            </Link>
            , gyms) and a single neighbourhood so the list stays personal and easy to review.
          </li>
          <li>
            <strong>Audit:</strong> Record one biggest-gap sentence per business—missing site, broken SSL warning, slow mobile load, or no WhatsApp booking—alongside a clearly labelled monthly sales estimate in your currency.
          </li>
          <li>
            <strong>Ranking:</strong> Score each prospect from 0 to 100 based on website gap, review count, star rating, contact availability, and category fit so the strongest web design leads sit at the top.
          </li>
          <li>
            <strong>Build Demo:</strong> Turn the top prospect into a structured prompt for Lovable, Bolt, Claude Code, or Codex, and preview it before messaging. Hosting stays with you.
          </li>
          <li>
            <strong>Outreach:</strong> Draft an editable Hinglish or English first message for WhatsApp (demo-first, no price up front), plus a day-3 follow-up and optional email draft using your configured one-time build price (or price-free if unset).
          </li>
        </ol>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Try the website leads finder with sample data</h2>
        <p className="mt-3">
          Before running a live search on your own locality, test the{" "}
          <Link href="/tools/businesses-near-me-without-website" className="font-semibold text-[var(--blue)] hover:underline">
            businesses without websites near me finder
          </Link>{" "}
          or read our step-by-step guide on{" "}
          <Link href="/playbooks/how-to-find-businesses-without-websites" className="font-semibold text-[var(--blue)] hover:underline">
            how to find businesses without websites
          </Link>{" "}
          and{" "}
          <Link href="/playbooks/how-to-get-web-design-clients" className="font-semibold text-[var(--blue)] hover:underline">
            how to get web design clients
          </Link>
          .
        </p>

        <SeoFaqSection items={FAQ} />

        <SeoCtaBanner
          heading="Walk through the Bandra demo with zero setup"
          body="Inspect the seeded 12-business dentist run across Scrape, Audit, Rank, Build, and Outreach—no API keys required."
          links={[
            { href: "/tools/businesses-near-me-without-website", label: "Try sample finder" },
            { href: "/local-business-leads", label: "Local business leads" },
          ]}
        />
      </article>
      </main>
    </PublicShell>
  );
}
