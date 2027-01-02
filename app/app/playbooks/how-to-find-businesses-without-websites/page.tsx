import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { PageArt } from "@/components/marketing/PageArt";
import { SeoBreadcrumbs, SeoCtaBanner, SeoFaqSection, SeoStructuredData } from "@/components/marketing/SeoPageBlocks";

const FAQ = [
  {
    q: "What is the fastest way to find businesses without websites on Google Maps?",
    a: "Search one service category plus one specific neighbourhood (12–25 listings), inspect the website field on every pin, and keep businesses with strong ratings and reviews whose website slot is empty or points only to a free social page.",
  },
  {
    q: "Should I skip businesses that already list a website?",
    a: "Not automatically. Many local listings link to a broken domain, an insecure HTTP page, or a multi-second mobile site with no clear WhatsApp or booking button—those weak sites score high in Audit too.",
  },
  {
    q: "How large should each search batch be?",
    a: "Start around 12–25 listings per neighbourhood. That gives you enough prospects to rank and build 3–5 strong demos without drowning in untouched leads.",
  },
] as const;

const BREADCRUMBS = [
  { name: "Home", path: "/" },
  { name: "Playbooks", path: "/#playbooks" },
  { name: "How to find businesses without websites", path: "/playbooks/how-to-find-businesses-without-websites" },
] as const;

export const metadata = pageMeta(
  "How to find businesses without websites",
  "A practical step-by-step guide on how to find businesses without websites using neighbourhood Google Maps filtering, gap auditing, and 0–100 prospect scoring.",
  "/playbooks/how-to-find-businesses-without-websites",
  {
    englishOnly: true,
    keywords: [
      "how to find businesses without websites",
      "find businesses without websites",
      "list of businesses without websites",
      "website leads finder",
    ],
  },
);

export default function HowToFindBusinessesPlaybook() {
  return (
    <PublicShell bgClassName="bg-white">
      <SeoStructuredData breadcrumbs={BREADCRUMBS} faq={FAQ} />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <SeoBreadcrumbs items={BREADCRUMBS} />
        <h1 className="font-display text-4xl text-[var(--ink)]">How to find businesses without websites</h1>
        <p className="mt-4">
          Finding no-website leads works best when you treat it as a tight neighbourhood filter rather than a giant citywide scrape. Below is the exact workflow used inside Slingif—from choosing a niche and locality to auditing each listing before writing a single outreach message.
        </p>
        <PageArt src="/brand/page-playbook-find-businesses.webp" width={1920} height={1280} priority alt="A clay figure inspecting neighbourhood shop pins with a magnifying glass and checklist" />

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">1. Pair one high-trust niche with one locality</h2>
        <p className="mt-3">
          Categories like dentists, salons, clinics, spas, gyms,{" "}
          <Link href="/without-website/restaurants" className="font-semibold text-[var(--blue)] hover:underline">
            restaurants
          </Link>
          , cafes, lawyers, doctors, and coaching institutes depend on local trust and phone inquiries. Pairing &ldquo;dentist&rdquo; with &ldquo;Bandra, Mumbai&rdquo; instead of a whole country gives you addresses and neighbourhood landmarks you can reference naturally.
        </p>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">2. Separate missing sites from weak free links</h2>
        <p className="mt-3">
          Empty website fields are obvious targets, yet many listings point to Instagram bios, outdated aggregator profiles, or HTTP-only pages flashing &ldquo;Not Secure&rdquo; warnings. Test our{" "}
          <Link href="/tools/businesses-near-me-without-website" className="font-semibold text-[var(--blue)] hover:underline">
            businesses without websites near me finder
          </Link>{" "}
          to see how both missing and weak sites are surfaced in the Bandra demo.
        </p>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">3. Rank by reviews + contactability before building</h2>
        <p className="mt-3">
          Never build a demo site for a business with zero reviews or no phone number. Rank listings by website gap, star rating, review count, and WhatsApp/phone reachability first—then focus your{" "}
          <Link href="/small-business-lead-generation" className="font-semibold text-[var(--blue)] hover:underline">
            small business lead generation
          </Link>{" "}
          effort on the top three prospects.
        </p>

        <SeoFaqSection items={FAQ} />

        <SeoCtaBanner
          heading="Practice on the sample finder or jump into the demo"
          body="Filter the 12 seeded Bandra dentists by missing site, inspect the audit sentence, and copy a build prompt."
          links={[
            { href: "/tools/businesses-near-me-without-website", label: "Try the near-me tool" },
            { href: "/playbooks/how-to-get-web-design-clients", label: "Next: Get web design clients" },
          ]}
        />
      </article>
      </main>
    </PublicShell>
  );
}
