import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PageArt } from "@/components/marketing/PageArt";
import { PricingPlans } from "@/components/marketing/PricingPlans";
import {
  JsonLd,
  breadcrumbListSchema,
  organizationSchema,
  softwareOffersSchema,
} from "@/components/marketing/SeoPageBlocks";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { getCheckoutAvailability, PRICING_FAQ } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export const metadata = pageMeta(
  "Pricing Plans for Local Lead Generation",
  `${brand.name} plans: Free ($0), Pro ($19/mo or $190/yr), and Studio ($39/mo or $390/yr) in USD, with INR & UPI checkout via Dodo Payments.`,
  "/pricing",
  { englishOnly: true },
);

export default function PricingPage() {
  const checkoutAvailability = getCheckoutAvailability();

  return (
    <PublicShell bgClassName="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organizationSchema(),
            breadcrumbListSchema([
              { name: "Home", path: "/" },
              { name: "Pricing", path: "/pricing" },
            ]),
            {
              "@type": "SoftwareApplication",
              name: brand.name,
              url: `${brand.url}/pricing`,
              inLanguage: "en",
              applicationCategory: "BusinessApplication",
              provider: { "@id": `${brand.url}#organization` },
              offers: softwareOffersSchema(),
            },
            {
              "@type": "FAQPage",
              inLanguage: "en",
              mainEntity: PRICING_FAQ.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ],
        }}
      />
      <main>
      <section className="mx-auto max-w-[1150px] px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--blue)]">Pricing</p>
          <h1 className="mt-2 font-display text-4xl tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
            Simple plans for finding &amp; closing local web clients.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--body)]">
            Start free with the seeded demo run. Upgrade to Pro or Studio when you are ready to scrape live markets. These subscription prices are separate from the one-time website offer you charge your own clients.
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          <PageArt
            src="/brand/page-pricing.webp"
            width={2000}
            height={1078}
            priority
            alt="Clay shop pedestals labelled Free, Pro, and Studio with coins beside a figure launching a price tag"
          />
        </div>

        <div className="mt-10">
          <PricingPlans checkoutAvailability={checkoutAvailability} showComparison />
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-[20px] border border-[var(--line)] bg-white p-6">
            <h2 className="font-display text-xl text-[var(--ink)]">Billing, cancellation &amp; refunds</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--body)]">
              Subscriptions are billed via Dodo Payments, our Merchant of Record, which handles global VAT/GST/sales tax, invoicing, and payment security. Cancel anytime from your workspace Billing page — paid access stays active until the end of your current billing period.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              <Link href="/refund-policy" className="text-[var(--blue)] hover:underline">
                Read Refund &amp; Cancellation Policy →
              </Link>
              <Link href="/terms" className="text-[var(--ink)] hover:underline">
                Terms
              </Link>
              <Link href="/privacy" className="text-[var(--ink)] hover:underline">
                Privacy
              </Link>
            </div>
          </div>

          <div className="rounded-[20px] border border-[var(--line)] bg-white p-6">
            <h2 className="font-display text-xl text-[var(--ink)]">Need help choosing a plan?</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--body)]">
              Questions about annual billing, INR/UPI checkout, Studio limits, or team workflows? Reach our support team directly and we will reply promptly.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-semibold">
              <a href={`mailto:${brand.contactEmail}`} className="text-[var(--blue)] hover:underline">
                {brand.contactEmail}
              </a>
              <Link href="/contact" className="text-[var(--ink)] hover:underline">
                Contact page →
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="font-display text-2xl text-[var(--ink)]">Pricing FAQ</h2>
          <div className="mt-6 space-y-4">
            {PRICING_FAQ.map((item) => (
              <div key={item.q} className="rounded-[18px] border border-[var(--line)] bg-white p-5">
                <h3 className="font-display text-base font-semibold text-[var(--ink)]">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--body)]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      </main>
    </PublicShell>
  );
}
