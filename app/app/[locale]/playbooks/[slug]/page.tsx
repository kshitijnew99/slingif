import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { IntlLink } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PLAYBOOKS, playbookBySlug } from "@/lib/playbooks";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { PageArt } from "@/components/marketing/PageArt";

const PLAYBOOK_ART: Record<string, string> = {
  "whatsapp-pitch-structure": "/brand/page-playbook-whatsapp.webp",
  "picking-a-niche-and-city": "/brand/page-playbook-niche.webp",
  "pricing-the-website-offer": "/brand/page-playbook-pricing.webp",
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => PLAYBOOKS.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  const book = playbookBySlug(slug);
  if (!book) {
    return pageMeta("Playbook", `Playbook for ${brand.name}.`, `/playbooks/${slug}`, { locale });
  }
  const t = await getTranslations({ locale, namespace: "playbooks.items" });
  return pageMeta(t(`${slug}.title`), t(`${slug}.description`), `/playbooks/${slug}`, { locale });
}

export default async function PlaybookPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  setRequestLocale(locale);

  const book = playbookBySlug(slug);
  if (!book) notFound();

  const t = await getTranslations({ locale, namespace: "playbooks" });
  const sections = t.raw(`items.${slug}.sections`) as Array<{ h: string; p: string }>;

  return (
    <PublicShell bgClassName="bg-white">
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <IntlLink href="/#playbooks" className="text-sm font-semibold text-[var(--blue)]">
          {t("backLabel")}
        </IntlLink>
        <h1 className="mt-3 font-display text-4xl text-[var(--ink)]">{t(`items.${slug}.title`)}</h1>
        <p className="mt-3 text-[var(--body)]">{t(`items.${slug}.description`)}</p>
        {PLAYBOOK_ART[book.slug] && <PageArt src={PLAYBOOK_ART[book.slug]} alt={t(`items.${slug}.alt`)} />}
        {sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="font-display text-2xl text-[var(--ink)]">{s.h}</h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--body)]">{s.p}</p>
          </section>
        ))}
      </article>
    </PublicShell>
  );
}
