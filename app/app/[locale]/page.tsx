import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HomeSeoArticle } from "@/components/marketing/HomeSeoArticle";
import { brand } from "@/lib/brand";
import { routing, localizedPath, type Locale } from "@/i18n/routing";
import { localizedPageMeta } from "@/lib/page-meta";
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
import { IntlLink } from "@/i18n/navigation";
import seed from "@/data/leads-seed.json";
import { scoreLead } from "@/lib/scoring";
import type { AuditResult, Lead } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return localizedPageMeta(params, "home", "/", true);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = hasLocale(routing.locales, rawLocale) ? rawLocale : routing.defaultLocale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "home" });
  const faqItems = t.raw("faq.items") as Array<{ q: string; a: string }>;
  const steps = t.raw("howItWorks.steps") as Array<{
    title: string;
    heading: string;
    body: string;
    alt: string;
    bullets: string[];
  }>;
  const manualBullets = t.raw("compare.manualBullets") as string[];
  const pipelineBullets = t.raw("compare.pipelineBullets") as string[];
  const pricingGroups = t.raw("pricing.groups") as Array<{ name: string; rows: string[] }>;

  const leads = seed.leads as Lead[];
  const audits = seed.audits as Record<string, AuditResult>;
  const sample = leads
    .map((l) => scoreLead(l, audits[l.id]))
    .sort((a, b) => b.score - a.score)[0];

  const stepImages = [
    { src: "/brand/step-find-lead-matched.webp", w: 2080, h: 1136 },
    { src: "/brand/step-audit-matched.webp", w: 1024, h: 682 },
    { src: "/brand/step-ranking-matched.webp", w: 1024, h: 682 },
    { src: "/brand/step-build-demo-matched.webp", w: 1024, h: 682 },
    { src: "/brand/step-outreach-matched.webp", w: 1024, h: 559 },
  ];

  const pageUrl = `${brand.url}${localizedPath("/", locale) === "/" ? "" : localizedPath("/", locale)}`;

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
                url: pageUrl,
                inLanguage: locale,
                description: t("jsonLd.websiteDesc"),
              },
              {
                "@type": "SoftwareApplication",
                name: brand.name,
                url: pageUrl,
                inLanguage: locale,
                applicationCategory: "BusinessApplication",
                description: t("jsonLd.softwareDesc"),
              },
              {
                "@type": "FAQPage",
                inLanguage: locale,
                mainEntity: faqItems.map((item) => ({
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
              alt={t("hero.artAlt")}
              width={2080}
              height={1136}
              className="hero-stage-art"
            />
            <div className="hero-stage-copy">
              <div className="hero-stage-badge">{t("hero.badge")}</div>
              <h1 className="font-display">
                {t("hero.line1")}
                <br />
                {t("hero.line2")}
                <br />
                {t("hero.line3")}
              </h1>
              <p className="hero-stage-sub">{t("hero.sub")}</p>
              <div className="hero-stage-actions flex flex-wrap items-center justify-center gap-3">
                <Link href="/signup" className="hero-stage-btn rounded-full bg-[var(--blue)] text-white">
                  {t("hero.startFree")}
                </Link>
                <a href="#how-it-works" className="hero-stage-btn rounded-full border border-[var(--line-cool)] bg-white text-[#171717]">
                  {t("hero.howItWorks")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative -mt-6 overflow-hidden bg-transparent pt-6 lg:-mt-12 lg:pt-12">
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
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">{t("featuresSection.kicker")}</p>
          <h2 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] text-[var(--ink)]">{t("featuresSection.title")}</h2>
          <p className="mt-3 max-w-2xl text-[var(--body)]">{t("featuresSection.body")}</p>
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
            <h2 className="font-display text-[clamp(1.65rem,5.5vw,2.6rem)] leading-[1.15] text-[var(--ink)]">{t("compare.title")}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-neutral-700)] sm:text-base">
              {t("compare.body")}
            </p>
          </div>
          <div className="mx-auto mt-7 w-full max-w-[880px] sm:mt-10">
            <img
              src={brand.compareArt}
              alt={t("compare.artAlt")}
              width={2080}
              height={1136}
              className="mx-auto block h-auto w-[88%] max-w-[330px] brightness-[1.08] contrast-[1.04] mix-blend-multiply sm:w-full sm:max-w-[540px] md:max-w-[880px] xl:brightness-100 xl:contrast-100"
            />
            <div className="mt-7 grid gap-8 md:mt-5 md:grid-cols-2 md:gap-10">
              <div className="min-w-0 text-center md:px-2 md:text-left">
                <h3 className="font-display text-[1.45rem] leading-tight text-[var(--ink)] sm:text-[1.85rem] md:text-[2rem]">{t("compare.manualTitle")}</h3>
                <ul className="mx-auto mt-3 w-fit max-w-[320px] list-disc space-y-2 pl-5 text-left text-[0.95rem] leading-relaxed text-[var(--body)] sm:max-w-[380px] md:mx-0 md:w-auto md:max-w-none md:text-base">
                  {manualBullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
              <div className="min-w-0 text-center md:px-2 md:text-left">
                <h3 className="font-display text-[1.45rem] leading-tight text-[var(--ink)] sm:text-[1.85rem] md:text-[2rem]">{t("compare.pipelineTitle")}</h3>
                <ul className="mx-auto mt-3 w-fit max-w-[320px] list-disc space-y-2 pl-5 text-left text-[0.95rem] leading-relaxed text-[var(--body)] sm:max-w-[380px] md:mx-0 md:w-auto md:max-w-none md:text-base">
                  {pipelineBullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="relative z-10 mx-auto max-w-[1160px] scroll-mt-24 px-4 py-12 sm:px-6 lg:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-[clamp(1.65rem,5.5vw,2.6rem)] leading-[1.15] text-[var(--ink)]">{t("howItWorks.title")}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-neutral-700)] sm:text-base">
              {t("howItWorks.body")}
            </p>
          </div>
          <div className="mt-10 space-y-12 md:space-y-14">
            {steps.map((tool, i) => (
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
                    {t("howItWorks.explorePrefix")} {tool.title} →
                  </Link>
                </div>
                <div className={`flex min-w-0 items-center justify-center bg-transparent ${i % 2 ? "md:order-1" : ""}`}>
                  <img
                    src={stepImages[i].src}
                    alt={tool.alt}
                    width={stepImages[i].w}
                    height={stepImages[i].h}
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
          width={2112}
          height={1168}
          loading="lazy"
          decoding="async"
          className="pricing-section-bg"
        />
        <div className="pricing-section-fade" aria-hidden="true" />
        <div className="pricing-section-inner relative z-10 mx-auto max-w-[1150px] px-4 py-16 sm:px-6 lg:py-20">
          <h2 className="pricing-heading">{t("pricing.heading")}</h2>
          <p className="pricing-sub">{t("pricing.sub")}</p>
          <DragScrollRow className="-mx-4 mt-8 flex flex-nowrap items-stretch gap-3 px-4 pb-2 sm:-mx-6 sm:px-6 md:hidden" aria-label={t("pricing.ariaLabel")}>
            {TOOL_PRICING.columns.map((c) => {
              const popular = "popular" in c && c.popular;
              const colName = t(`pricing.columns.${c.id}.name`);
              const colPrice = t(`pricing.columns.${c.id}.price`);
              const colBlurb = t(`pricing.columns.${c.id}.blurb`);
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
                      <div className="text-[15px] font-semibold text-[#111827]">{colName}</div>
                      <div className="mt-1 text-[28px] font-bold leading-tight tracking-[-0.03em] tabular-nums text-[#111827]">
                        {colPrice}
                      </div>
                    </div>
                    {popular ? (
                      <span className="shrink-0 rounded-full bg-[#1e3a5f] px-3 py-1 text-xs font-semibold text-white">
                        {t("pricing.mostPopular")}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm leading-snug text-[#6b7280]">{colBlurb}</p>
                  <div className="mt-4 space-y-3 border-t border-[#e8edf3] pt-4">
                    {TOOL_PRICING.groups.map((g, gi) => (
                      <div key={g.name}>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">
                          {pricingGroups[gi]?.name ?? g.name}
                        </div>
                        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
                          {g.rows.map((r, ri) => {
                            const included = r[c.id];
                            return (
                              <li
                                key={r.label}
                                className={`flex items-center gap-2 text-xs ${
                                  included ? "font-medium text-[#111827]" : "text-[#6b7280]"
                                }`}
                              >
                                <PlanMark included={included} yesLabel={t("pricing.included")} noLabel={t("pricing.notIncluded")} />
                                <span>{pricingGroups[gi]?.rows[ri] ?? r.label}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="mt-auto pt-5">
                    {c.id === "free" ? (
                      <IntlLink
                        href="/demo"
                        draggable={false}
                        className="flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#dbe4f0] bg-white px-4 text-sm font-semibold text-[#1e3a5f] transition"
                      >
                        {t("pricing.choose")}
                      </IntlLink>
                    ) : (
                      <Link
                        href="/signup"
                        draggable={false}
                        className={`flex min-h-[44px] w-full items-center justify-center rounded-full px-4 text-sm font-semibold transition ${
                          popular ? "bg-[#3b82f6] text-white" : "border border-[#dbe4f0] bg-white text-[#1e3a5f]"
                        }`}
                      >
                        {t("pricing.choose")}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </DragScrollRow>
          <div className="pricing-card hidden md:block">
            <div className="pricing-scroll">
              <div className="pricing-board">
                <div className="pricing-grid">
                  <div className="pricing-features-label">{t("pricing.featuresLabel")}</div>
                  {TOOL_PRICING.columns.map((c) => {
                    const popular = "popular" in c && c.popular;
                    return (
                      <div key={c.id} className={`pricing-plan${popular ? " pricing-plan-pro" : ""}`}>
                        {popular ? <span className="pricing-badge">{t("pricing.mostPopular")}</span> : null}
                        <div className="pricing-plan-name">{t(`pricing.columns.${c.id}.name`)}</div>
                        <div className="pricing-plan-price">{t(`pricing.columns.${c.id}.price`)}</div>
                        <div className="pricing-plan-blurb">{t(`pricing.columns.${c.id}.blurb`)}</div>
                      </div>
                    );
                  })}
                  {TOOL_PRICING.groups.map((g, gi) => (
                    <PricingGroup
                      key={g.name}
                      name={pricingGroups[gi]?.name ?? g.name}
                      rows={g.rows.map((r, ri) => ({ ...r, label: pricingGroups[gi]?.rows[ri] ?? r.label }))}
                      yesLabel={t("pricing.included")}
                      noLabel={t("pricing.notIncluded")}
                    />
                  ))}
                  <div className="pricing-choose-cell" />
                  {TOOL_PRICING.columns.map((c) => {
                    const popular = "popular" in c && c.popular;
                    return (
                      <div key={c.id} className={`pricing-choose-cell${popular ? " pricing-plan-pro" : ""}`}>
                        {c.id === "free" ? (
                          <IntlLink href="/demo" className="pricing-choose">
                            {t("pricing.choose")}
                          </IntlLink>
                        ) : (
                          <Link href="/signup" className={popular ? "pricing-choose pricing-choose-pro" : "pricing-choose"}>
                            {t("pricing.choose")}
                          </Link>
                        )}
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
            <h2 className="font-display text-3xl text-[var(--ink)]">{t("faq.heading")}</h2>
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
            <h2 className="font-display text-3xl">{t("cta.heading")}</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/signup" className="rounded-full bg-[var(--blue)] px-5 py-3 text-sm font-semibold">
                {t("cta.startFree")}
              </Link>
              <IntlLink href="/demo" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)]">
                {t("cta.openDemo")}
              </IntlLink>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

function PlanMark({ included, yesLabel, noLabel }: { included: boolean; yesLabel: string; noLabel: string }) {
  if (!included) {
    return (
      <span className="pricing-cross" aria-label={noLabel}>
        ×
      </span>
    );
  }
  return (
    <span className="pricing-check" aria-label={yesLabel}>
      ✓
    </span>
  );
}

function PricingGroup({
  name,
  rows,
  yesLabel,
  noLabel,
}: {
  name: string;
  rows: readonly { label: string; free: boolean; pro: boolean; studio: boolean }[];
  yesLabel: string;
  noLabel: string;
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
            <PlanMark included={r.free} yesLabel={yesLabel} noLabel={noLabel} />
          </div>
          <div className="pricing-feature-value pricing-plan-pro">
            <PlanMark included={r.pro} yesLabel={yesLabel} noLabel={noLabel} />
          </div>
          <div className="pricing-feature-value">
            <PlanMark included={r.studio} yesLabel={yesLabel} noLabel={noLabel} />
          </div>
        </div>
      ))}
    </>
  );
}
