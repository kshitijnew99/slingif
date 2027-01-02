import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { HomeSeoArticle } from "@/components/marketing/HomeSeoArticle";
import { brand } from "@/lib/brand";
import { LOCALE_META, routing, localizedPath, type Locale } from "@/i18n/routing";
import { localizedPageMeta } from "@/lib/page-meta";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { JsonLd, organizationSchema, softwareOffersSchema } from "@/components/marketing/SeoPageBlocks";
import { DashboardPreview } from "@/components/marketing/DashboardPreview";
import { FeaturesBento } from "@/components/marketing/FeaturesBento";
import { HeroCloud, SectionCloud } from "@/components/marketing/CloudDecor";
import { FaqList } from "@/components/marketing/FaqList";
import { ShieldArt } from "@/components/illustrations/Illustrations";
import { SamplePlaybooksSection } from "@/components/marketing/SamplePlaybooksSection";
import { PricingPlans } from "@/components/marketing/PricingPlans";
import { getCheckoutAvailability } from "@/lib/pricing";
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
  const checkoutAvailability = getCheckoutAvailability();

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
  const inLanguage = LOCALE_META[locale].hreflang;

  return (
    <PublicShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organizationSchema(),
            {
              "@type": "WebSite",
              name: brand.name,
              url: pageUrl,
              inLanguage,
              description: t("jsonLd.websiteDesc"),
              publisher: { "@id": `${brand.url}#organization` },
            },
            {
              "@type": "SoftwareApplication",
              name: brand.name,
              url: pageUrl,
              inLanguage,
              applicationCategory: "BusinessApplication",
              description: t("jsonLd.softwareDesc"),
              provider: { "@id": `${brand.url}#organization` },
              offers: softwareOffersSchema(),
            },
            {
              "@type": "FAQPage",
              inLanguage,
              mainEntity: faqItems.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ],
        }}
      />
      <main>
      <section className="relative -mt-[4.5rem] overflow-hidden pt-[4.5rem]">
        <HeroCloud />
        <div className="relative z-10 mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
          <div className="hero-stage">
            <img
              src={brand.heroImage}
              alt={t("hero.artAlt")}
              width={2080}
              height={1136}
              fetchPriority="high"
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
          src={brand.workspaceHillsBg}
          alt=""
          aria-hidden="true"
          width={2640}
          height={864}
          loading="lazy"
          decoding="async"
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
              loading="lazy"
              decoding="async"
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
          <div className="mt-8">
            <PricingPlans checkoutAvailability={checkoutAvailability} showComparison compact />
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm font-semibold">
            <Link href="/pricing" className="text-[var(--blue)] hover:underline">
              Compare plans &amp; billing FAQ →
            </Link>
            <Link href="/refund-policy" className="text-[var(--muted-ink)] hover:text-[var(--ink)] hover:underline">
              Refund &amp; cancellation policy
            </Link>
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
      </main>
    </PublicShell>
  );
}
