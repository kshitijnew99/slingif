import type { Metadata } from "next";
import Link from "next/link";
import { HomeSeoArticle } from "@/components/marketing/HomeSeoArticle";
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME } from "@/lib/site";
import { brand } from "@/lib/brand";
import { HOME_FAQ } from "@/lib/faq";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { DashboardPreview } from "@/components/marketing/DashboardPreview";
import { DragScrollRow } from "@/components/marketing/DragScrollRow";
import { FeaturesBento } from "@/components/marketing/FeaturesBento";
import { HeroCloud, SectionCloud } from "@/components/marketing/CloudDecor";
import { FaqList } from "@/components/marketing/FaqList";
import { ShieldArt } from "@/components/illustrations/Illustrations";
import { SamplePlaybooksSection } from "@/components/marketing/SamplePlaybooksSection";
import { TOOL_PRICING } from "@/lib/pricing";
import { PLAYBOOKS } from "@/lib/playbooks";
import seed from "@/data/leads-seed.json";
import { scoreLead } from "@/lib/scoring";
import type { AuditResult, Lead } from "@/lib/types";
export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: brand.url },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: brand.url,
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: brand.heroImage, alt: `${brand.name}: ${brand.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [brand.heroImage],
  },
};

export default function HomePage() {
  const leads = seed.leads as Lead[];
  const audits = seed.audits as Record<string, AuditResult>;
  const sample = leads
    .map((l) => scoreLead(l, audits[l.id]))
    .sort((a, b) => b.score - a.score)[0];

  const tools = [
    {
      title: "Find Lead",
      heading: "Search a niche and a city, then keep the listings that matter",
      body: "Start from local businesses with reviews, and see the phone, the map pin, and whether a website exists.",
      image: "/brand/step-find-lead-matched.webp",
      alt: "Binoculars looking over a neighborhood map with shop pins",
      bullets: ["Search a niche and a city.", "Map, phone, reviews, and whether a site exists."],
    },
    {
      title: "Audit",
      heading: "Name the biggest gap on each business",
      body: "One sentence records the missing or weak website, so the later pitch names the actual gap.",
      image: "/brand/step-audit-matched.webp",
      alt: "Audit step with a performance gauge, a checklist, and a biggest-gap label",
      bullets: ["One biggest-gap sentence per business.", "See whether the site is missing, weak, or already in place."],
    },
    {
      title: "Ranking",
      heading: "Put the likeliest buyer at the top",
      body: "A 0–100 score orders the list, so weak or missing sites are the ones you review first.",
      image: "/brand/step-ranking-matched.webp",
      alt: "Ranking podium with a shop on first place and a score gauge",
      bullets: ["A 0–100 score puts the likeliest buyer first.", "Weak or missing sites rise to the top of the list."],
    },
    {
      title: "Build Demo",
      heading: "Turn the gap into a demo you can show",
      body: "Get a prompt for Lovable, Bolt, Claude Code, or Codex, and preview the demo in the app. Hosting stays with you.",
      image: "/brand/step-build-demo-matched.webp",
      alt: "Clay blocks assembling a demo website layout",
      bullets: ["A prompt for Lovable, Bolt, Claude Code, or Codex.", "An in-app preview. Hosting stays with you."],
    },
    {
      title: "Outreach",
      heading: "Draft the note, then send it yourself",
      body: "Write the first message in Hinglish or English for WhatsApp, email, or Instagram, plus a day-3 follow-up.",
      image: "/brand/step-outreach-matched.webp",
      alt: "A slingshot sending a message toward a phone and a local shop",
      bullets: ["Hinglish or English, WhatsApp, email, or Instagram.", "A first note and a day-3 follow-up you send yourself."],
    },
  ];

  return (
    <PublicShell>
      <link rel="preload" as="image" href={brand.heroSky} type="image/webp" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                name: brand.name,
                url: brand.url,
                description: brand.description,
              },
              {
                "@type": "SoftwareApplication",
                name: brand.name,
                url: brand.url,
                applicationCategory: "BusinessApplication",
                description: brand.description,
              },
              {
                "@type": "FAQPage",
                mainEntity: HOME_FAQ.map((item) => ({
                  "@type": "Question",
                  name: item.q,
                  acceptedAnswer: { "@type": "Answer", text: item.a },
                })),
              },
            ],
          }),
        }}
      />
      <section className="relative -mt-[4.5rem] overflow-hidden pt-[4.5rem]">
        <HeroCloud />
        <div className="relative z-10 mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
          <div className="hero-stage">
            <img
              src={brand.heroImage}
              alt={`${brand.name} clay illustration of a slingshot aimed at a local shop`}
              width={2080}
              height={1136}
              className="hero-stage-art"
            />
            <div className="hero-stage-copy">
              <div className="hero-stage-badge">For freelancers selling websites</div>
              <h1 className="font-display">
                Find businesses
                <br />
                without websites.
                <br />
                Pitch a free demo.
              </h1>
              <p className="hero-stage-sub">
                Search a niche and city, audit the gap, and draft the WhatsApp note.
              </p>
              <div className="hero-stage-actions flex flex-wrap items-center justify-center gap-3">
                <Link href="/signup" className="hero-stage-btn rounded-full bg-[var(--blue)] text-white">
                  Start Free →
                </Link>
                <a href="#how-it-works" className="hero-stage-btn rounded-full border border-[var(--line-cool)] bg-white text-[#171717]">
                  See How It Works
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative -mt-20 overflow-hidden bg-transparent pt-20">
        <img
          src="/brand/workspace-hills-bg-v2.png"
          alt=""
          aria-hidden="true"
          width={2640}
          height={864}
          className="workspace-hills-bg pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <div className="relative z-10 mx-auto max-w-[1160px] px-4 pb-8 pt-6 sm:px-6">
          <DashboardPreview />
        </div>
      </section>

      <section id="features" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">Features</p>
        <h2 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] text-[var(--ink)]">From a city search to a note you can send.</h2>
        <p className="mt-3 max-w-2xl text-[var(--body)]">Find the businesses, see the gap, and leave with a draft. The pictures below use the seeded Bandra demo.</p>
        <div className="mt-8">
          <FeaturesBento />
        </div>
        </div>
      </section>

      <div className="relative overflow-hidden bg-white xl:bg-[#eef1f5]">
        <img
          src={brand.compareModulesBg}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          width={2480}
          height={2480}
          className="pointer-events-none absolute inset-0 hidden h-full w-full object-fill xl:block"
        />
      <section id="compare" className="relative z-10 mx-auto max-w-[1160px] px-4 py-12 sm:px-6 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-[clamp(1.65rem,5.5vw,2.6rem)] leading-[1.15] text-[var(--ink)]">Manual hunting vs the one pipeline.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-neutral-700)] sm:text-base">
            A hand-copied search leaves every listing equal. The pipeline scores the gap, ranks who is worth the work, and drafts the pitch.
          </p>
        </div>
        <div className="mx-auto mt-7 w-full max-w-[880px] sm:mt-10">
          <img
            src={brand.compareArt}
            alt="Manual hunting shown as a tangled search, beside one pipeline that launches a website demo"
            width={2080}
            height={1136}
            className="mx-auto block h-auto w-[88%] max-w-[330px] brightness-[1.08] contrast-[1.04] mix-blend-multiply sm:w-full sm:max-w-[540px] md:max-w-[880px] xl:brightness-100 xl:contrast-100"
          />
          <div className="mt-7 grid gap-8 md:mt-5 md:grid-cols-2 md:gap-10">
            <div className="min-w-0 text-center md:px-2 md:text-left">
              <h3 className="font-display text-[1.45rem] leading-tight text-[var(--ink)] sm:text-[1.85rem] md:text-[2rem]">Manual hunting</h3>
              <ul className="mx-auto mt-3 w-fit max-w-[320px] list-disc space-y-2 pl-5 text-left text-[0.95rem] leading-relaxed text-[var(--body)] sm:max-w-[380px] md:mx-0 md:w-auto md:max-w-none md:text-base">
                <li>Google Maps tabs, copied by hand into a sheet.</li>
                <li>No audit, so every listing looks equally worth a message.</li>
                <li>A generic pitch that never names the gap.</li>
              </ul>
            </div>
            <div className="min-w-0 text-center md:px-2 md:text-left">
              <h3 className="font-display text-[1.45rem] leading-tight text-[var(--ink)] sm:text-[1.85rem] md:text-[2rem]">One pipeline</h3>
              <ul className="mx-auto mt-3 w-fit max-w-[320px] list-disc space-y-2 pl-5 text-left text-[0.95rem] leading-relaxed text-[var(--body)] sm:max-w-[380px] md:mx-0 md:w-auto md:max-w-none md:text-base">
                <li>Ranked leads, with the weak or missing site scored first.</li>
                <li>A rupee estimate labelled as a pitch figure.</li>
                <li>A demo-first WhatsApp pitch in Hinglish or English.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="relative z-10 mx-auto max-w-[1160px] scroll-mt-24 px-4 py-12 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-[clamp(1.65rem,5.5vw,2.6rem)] leading-[1.15] text-[var(--ink)]">Five steps from a local search to a sent note.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-neutral-700)] sm:text-base">
            Find businesses without websites, audit the gap, rank who is worth the work, build a demo, and draft the outreach.
          </p>
        </div>
        <div className="mt-10 space-y-12 md:space-y-14">
          {tools.map((tool, i) => (
            <article key={tool.title} className="grid items-center gap-5 md:grid-cols-2 md:gap-8">
              <div className={`mx-auto flex min-w-0 w-full max-w-[360px] flex-col items-center bg-transparent p-0 text-center sm:max-w-[440px] sm:p-2 md:mx-0 md:w-[92%] md:max-w-none md:items-start md:self-center md:justify-self-center md:text-left ${i % 2 ? "md:order-2" : ""}`}>
                <p className="text-xs font-semibold text-[var(--color-neutral-700)]">{tool.title}</p>
                <h3 className="mt-2 font-display text-[1.4rem] leading-tight text-[var(--ink)] sm:text-[1.65rem]">{tool.heading}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-neutral-700)] sm:text-[0.95rem]">{tool.body}</p>
                <ul className="mx-auto mt-3 w-fit max-w-[320px] space-y-1.5 text-left text-sm text-[var(--body)] sm:max-w-[380px] md:mx-0 md:w-auto md:max-w-none">
                  {tool.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0 text-[var(--blue)]" aria-hidden="true">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-3 inline-flex min-h-[44px] w-fit items-center justify-center gap-1 self-center py-2 text-sm font-semibold text-[var(--ink)] hover:text-[var(--blue)] md:justify-start md:self-start">
                  Explore {tool.title} →
                </Link>
              </div>
              <div className={`flex min-w-0 items-center justify-center bg-transparent ${i % 2 ? "md:order-1" : ""}`}>
                <img
                  src={tool.image}
                  alt={tool.alt}
                  loading="lazy"
                  decoding="async"
                  className="mx-auto h-auto w-[72%] max-w-[235px] object-contain brightness-[1.06] contrast-[1.04] mix-blend-multiply sm:w-[76%] sm:max-w-[280px] md:w-full md:max-w-[440px] xl:brightness-100 xl:contrast-100"
                />
              </div>
            </article>
          ))}
        </div>
      </section>
      </div>

      {sample && <SamplePlaybooksSection sample={sample} playbooks={PLAYBOOKS} />}

      <section id="pricing" className="pricing-section relative scroll-mt-24 overflow-hidden">
        <img
          src={brand.cloudBand}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pricing-section-bg"
        />
        <div className="pricing-section-fade" aria-hidden="true" />
        <div className="pricing-section-inner relative z-10 mx-auto max-w-[1150px] px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="pricing-heading">Start with the free demo run.</h2>
          <p className="pricing-sub">{TOOL_PRICING.note}</p>
          <DragScrollRow className="-mx-4 mt-8 flex flex-nowrap items-stretch gap-3 px-4 pb-2 sm:-mx-6 sm:px-6 md:hidden" aria-label="Pricing plans">
            {TOOL_PRICING.columns.map((c) => {
              const popular = "popular" in c && c.popular;
              return (
                <div
                  key={c.id}
                  className={`flex w-[78vw] max-w-[300px] shrink-0 select-none flex-col rounded-[22px] bg-white p-5 ${
                    popular
                      ? "border-2 border-[#3b82f6] shadow-[0_16px_36px_rgba(30,58,95,0.10)]"
                      : "border border-[#dbe4f0] shadow-[0_8px_24px_rgba(30,58,95,0.05)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[15px] font-semibold text-[#111827]">{c.name}</div>
                      <div className="mt-1 text-[28px] font-bold leading-tight tracking-[-0.03em] tabular-nums text-[#111827]">
                        {c.price}
                      </div>
                    </div>
                    {popular ? (
                      <span className="shrink-0 rounded-full bg-[#1e3a5f] px-3 py-1 text-xs font-semibold text-white">
                        Most Popular
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm leading-snug text-[#6b7280]">{c.blurb}</p>
                  <div className="mt-4 space-y-3 border-t border-[#e8edf3] pt-4">
                    {TOOL_PRICING.groups.map((g) => (
                      <div key={g.name}>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">
                          {g.name}
                        </div>
                        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
                          {g.rows.map((r) => {
                            const included = r[c.id];
                            return (
                              <li
                                key={r.label}
                                className={`flex items-center gap-2 text-xs ${
                                  included ? "font-medium text-[#111827]" : "text-[#6b7280]"
                                }`}
                              >
                                <PlanMark included={included} />
                                <span>{r.label}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="mt-auto pt-5">
                    <Link
                      href={c.id === "free" ? "/demo" : "/signup"}
                      draggable={false}
                      className={`flex min-h-[44px] w-full items-center justify-center rounded-full px-4 text-sm font-semibold transition ${
                        popular
                          ? "bg-[#3b82f6] text-white"
                          : "border border-[#dbe4f0] bg-white text-[#1e3a5f]"
                      }`}
                    >
                      Choose →
                    </Link>
                  </div>
                </div>
              );
            })}
          </DragScrollRow>
          <div className="pricing-card hidden md:block">
            <div className="pricing-scroll">
              <div className="pricing-board">
                <div className="pricing-grid">
                  <div className="pricing-features-label">Features</div>
                  {TOOL_PRICING.columns.map((c) => {
                    const popular = "popular" in c && c.popular;
                    return (
                      <div key={c.id} className={`pricing-plan${popular ? " pricing-plan-pro" : ""}`}>
                        {popular ? <span className="pricing-badge">Most Popular</span> : null}
                        <div className="pricing-plan-name">{c.name}</div>
                        <div className="pricing-plan-price">{c.price}</div>
                        <div className="pricing-plan-blurb">{c.blurb}</div>
                      </div>
                    );
                  })}
                  {TOOL_PRICING.groups.map((g) => (
                    <PricingGroup key={g.name} name={g.name} rows={g.rows} />
                  ))}
                  <div className="pricing-choose-cell" />
                  {TOOL_PRICING.columns.map((c) => {
                    const popular = "popular" in c && c.popular;
                    return (
                      <div key={c.id} className={`pricing-choose-cell${popular ? " pricing-plan-pro" : ""}`}>
                        <Link href={c.id === "free" ? "/demo" : "/signup"} className={popular ? "pricing-choose pricing-choose-pro" : "pricing-choose"}>
                          Choose →
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden">
        <SectionCloud />
        <div className="relative z-10 mx-auto grid max-w-[1160px] items-start gap-6 px-4 py-12 sm:px-6 md:grid-cols-[220px_1fr]">
          <ShieldArt className="w-full" />
          <div>
            <h2 className="font-display text-3xl text-[var(--ink)]">Questions</h2>
            <div className="mt-4">
              <FaqList />
            </div>
          </div>
        </div>
      </section>

      <HomeSeoArticle />

      <section className="relative overflow-hidden">
        <SectionCloud />
        <div className="relative z-10 mx-auto max-w-[1160px] px-4 pb-10 sm:px-6">
          <div className="rounded-[24px] bg-[var(--ink)] px-6 py-10 text-white">
            <h2 className="font-display text-3xl">Run the Bandra demo, then your own niche.</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-full bg-[var(--blue)] px-5 py-3 text-sm font-semibold">
                Start Free →
              </Link>
              <Link href="/demo" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]">
                Open the demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

function PlanMark({ included }: { included: boolean }) {
  if (!included) {
    return (
      <span className="pricing-cross" aria-label="Not included">
        ×
      </span>
    );
  }
  return (
    <span className="pricing-check" aria-label="Included">
      ✓
    </span>
  );
}

function PricingGroup({
  name,
  rows,
}: {
  name: string;
  rows: readonly { label: string; free: boolean; pro: boolean; studio: boolean }[];
}) {
  return (
    <>
      <div className="pricing-group">{name}</div>
      <div className="pricing-group pricing-group-plan" />
      <div className="pricing-group pricing-group-plan pricing-plan-pro" />
      <div className="pricing-group pricing-group-plan" />
      {rows.map((r) => (
        <div key={r.label} className="pricing-feature-row">
          <div className="pricing-feature-name">{r.label}</div>
          <div className="pricing-feature-value">
            <PlanMark included={r.free} />
          </div>
          <div className="pricing-feature-value pricing-plan-pro">
            <PlanMark included={r.pro} />
          </div>
          <div className="pricing-feature-value">
            <PlanMark included={r.studio} />
          </div>
        </div>
      ))}
    </>
  );
}
