import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { PageArt } from "@/components/marketing/PageArt";
import { SeoBreadcrumbs, SeoCtaBanner, SeoFaqSection, SeoStructuredData } from "@/components/marketing/SeoPageBlocks";

const FAQ = [
  {
    q: "Why target restaurants without websites instead of only relying on delivery apps?",
    a: "Restaurants often have hundreds of Google Maps reviews and food photos while sending diners to third-party delivery commissions or outdated Instagram links. A fast mobile page gives diners the menu, hours, location pin, and direct WhatsApp table/takeaway booking.",
  },
  {
    q: "What should a restaurant website demo include?",
    a: "Keep it focused: cuisine/dish highlights, clickable WhatsApp reservation or pickup button, scannable menu sections (no 12MB PDF downloads), Google rating social proof, opening hours, and embedded map directions.",
  },
  {
    q: "Is the restaurant audit example below from a real live restaurant?",
    a: "No—the card below is an illustrative sample template showing how Slingif formats a restaurant audit gap and WhatsApp first note so you can replicate the structure on real local listings you pull.",
  },
] as const;

const BREADCRUMBS = [
  { name: "Home", path: "/" },
  { name: "Local business leads", path: "/local-business-leads" },
  { name: "Restaurants without websites", path: "/without-website/restaurants" },
] as const;

export const metadata = pageMeta(
  "Restaurants without websites — web design leads",
  "How web designers find restaurants without websites on Google Maps, spot high-impact menu and table-booking gaps, and pitch a mobile-first restaurant demo.",
  "/without-website/restaurants",
  {
    englishOnly: true,
    keywords: [
      "restaurants without websites",
      "restaurant without website near me",
      "web design leads",
      "local business leads",
    ],
  },
);

export default function RestaurantsWithoutWebsitePage() {
  return (
    <PublicShell bgClassName="bg-white">
      <SeoStructuredData breadcrumbs={BREADCRUMBS} faq={FAQ} />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <SeoBreadcrumbs items={BREADCRUMBS} />
        <h1 className="font-display text-4xl text-[var(--ink)]">Restaurants without websites — leads for web designers</h1>
        <p className="mt-4">
          Across almost every busy dining neighbourhood, popular restaurants accumulate hundreds of Google Maps reviews, mouth-watering customer photos, and daily calls—yet leave their website link blank or pointing only to an aggregator listing or unclickable PDF. That makes hospitality one of the clearest niches for{" "}
          <Link href="/small-business-lead-generation" className="font-semibold text-[var(--blue)] hover:underline">
            small business lead generation
          </Link>
          .
        </p>
        <PageArt src="/brand/page-niche-restaurants.webp" width={1920} height={1280} priority alt="A local restaurant beside a glowing mobile menu demo launched by a slingshot" />

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">What the restaurant audit looks for</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <strong>Missing website or social-only link:</strong> Diners searching opening hours or menu prices bounce when there is no clean mobile page.
          </li>
          <li>
            <strong>Slow PDF menus:</strong> Pinch-to-zoom PDF menus fail on mobile 4G and rank poorly compared to lightweight HTML menu sections.
          </li>
          <li>
            <strong>No direct WhatsApp table or takeaway CTA:</strong> Orders default to high-commission apps instead of direct phone or WhatsApp messages.
          </li>
        </ul>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Illustrative restaurant pitch sample (demo format)</h2>
        <div className="mt-4 rounded-[20px] border border-[var(--line)] bg-white p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-ink)]">Sample illustration · not live data</div>
          <p className="mt-2 text-sm text-[var(--ink)]">
            <strong>Biggest gap example:</strong> &ldquo;Strong neighbourhood review count on Maps, but no dedicated mobile menu or direct WhatsApp table/takeaway link.&rdquo;
          </p>
          <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-[var(--cream)] p-4 text-xs leading-relaxed text-[var(--body)]">
{`Hi there

[Locality] mein dining options dekh raha tha aur aapka restaurant top ratings mein aaya — [Rating]★ aur [Reviews]+ reviews

Ek baat noticed ki: Google Maps par menu aur direct WhatsApp table booking page missing hai.

Chhota sa 30-second demo banaya hai aapke kitchen ke liye:
[your-demo-link]

Pasand aaye toh YES reply kar dijiye.`}
          </pre>
        </div>

        <h2 className="mt-10 font-display text-2xl text-[var(--ink)]">Explore more lead-finding workflows</h2>
        <p className="mt-3">
          Filter missing-website prospects in the{" "}
          <Link href="/tools/businesses-near-me-without-website" className="font-semibold text-[var(--blue)] hover:underline">
            businesses without websites near me sample tool
          </Link>
          , or review{" "}
          <Link href="/playbooks/how-to-get-web-design-clients" className="font-semibold text-[var(--blue)] hover:underline">
            how to get web design clients
          </Link>{" "}
          for follow-up timing and scope.
        </p>

        <SeoFaqSection items={FAQ} />

        <SeoCtaBanner
          heading="See the full 5-step pipeline in action"
          body="Open the Bandra dentist walkthrough to inspect live scoring, audit sentences, and demo prompts."
          links={[
            { href: "/local-business-leads", label: "Local business leads" },
            { href: "/playbooks/how-to-find-businesses-without-websites", label: "Finding businesses playbook" },
          ]}
        />
      </article>
      </main>
    </PublicShell>
  );
}
