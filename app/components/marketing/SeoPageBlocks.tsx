import Link from "next/link";
import { brand } from "@/lib/brand";
import { PLANS } from "@/lib/pricing";

export type SeoFaqItem = { q: string; a: string };
export type BreadcrumbItem = { name: string; path: string };

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${brand.url}#organization`,
    name: brand.name,
    url: brand.url,
    logo: `${brand.url}${brand.logo}`,
    contactPoint: {
      "@type": "ContactPoint",
      email: brand.contactEmail,
      contactType: "customer support",
    },
  };
}

export function breadcrumbListSchema(breadcrumbs: readonly BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.name,
      item: `${brand.url}${b.path === "/" ? "" : b.path}`,
    })),
  };
}

export function softwareOffersSchema() {
  const url = `${brand.url}/pricing`;
  return PLANS.flatMap((plan) => {
    if (plan.monthlyUsd === 0) {
      return [
        {
          "@type": "Offer",
          name: plan.name,
          price: "0",
          priceCurrency: "USD",
          url,
          description: plan.tagline,
        },
      ];
    }
    return [
      {
        "@type": "Offer",
        name: `${plan.name} (Monthly)`,
        price: String(plan.monthlyUsd),
        priceCurrency: "USD",
        url,
        description: `${plan.tagline} Billed monthly.`,
      },
      {
        "@type": "Offer",
        name: `${plan.name} (Annual)`,
        price: String(plan.yearlyUsd),
        priceCurrency: "USD",
        url,
        description: `${plan.tagline} Billed annually.`,
      },
    ];
  });
}

export function SeoStructuredData({
  breadcrumbs,
  faq,
}: {
  breadcrumbs: readonly BreadcrumbItem[];
  faq: readonly SeoFaqItem[];
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbListSchema(breadcrumbs),
          {
            "@type": "FAQPage",
            inLanguage: "en",
            mainEntity: faq.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          },
        ],
      }}
    />
  );
}

export function SeoBreadcrumbs({ items }: { items: readonly BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--muted-ink)]">
      {items.map((item, i) => (
        <span key={item.path} className="inline-flex items-center gap-2">
          {i > 0 && <span aria-hidden="true">/</span>}
          {i < items.length - 1 ? (
            <Link href={item.path} className="hover:text-[var(--blue)]">
              {item.name}
            </Link>
          ) : (
            <span className="text-[var(--ink)]">{item.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function SeoFaqSection({ heading = "Frequently asked questions", items }: { heading?: string; items: readonly SeoFaqItem[] }) {
  return (
    <section className="mt-12 border-t border-[var(--line)] pt-8">
      <h2 className="font-display text-2xl text-[var(--ink)]">{heading}</h2>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <details key={item.q} className="rounded-2xl border border-[var(--line)] bg-white px-4 py-3" open>
            <summary className="cursor-pointer list-none text-sm font-semibold text-[var(--ink)]">{item.q}</summary>
            <p className="mt-2 text-sm leading-relaxed text-[var(--body)]">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function SeoCtaBanner({
  heading,
  body,
  links = [],
}: {
  heading: string;
  body: string;
  links?: readonly { href: string; label: string }[];
}) {
  return (
    <section className="mt-10 rounded-[20px] bg-[var(--pale)] p-6">
      <h2 className="font-display text-2xl text-[var(--ink)]">{heading}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--body)]">{body}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/demo" className="inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
          Open Bandra demo →
        </Link>
        <Link href="/signup" className="inline-flex rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
          Start free
        </Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="inline-flex items-center px-2 py-2 text-sm font-semibold text-[var(--blue)] hover:underline">
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
