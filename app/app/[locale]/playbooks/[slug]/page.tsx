import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { IntlLink } from "@/i18n/navigation";
import { LOCALE_META, localizedPath, routing, type Locale } from "@/i18n/routing";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PLAYBOOKS, playbookBySlug } from "@/lib/playbooks";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { PageArt } from "@/components/marketing/PageArt";
import { JsonLd, breadcrumbListSchema, organizationSchema } from "@/components/marketing/SeoPageBlocks";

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
  const title = t(`items.${slug}.title`);
  const description = t(`items.${slug}.description`);
  const pagePath = localizedPath(`/playbooks/${slug}`, locale);
  const pageUrl = `${brand.url}${pagePath}`;
  const artSrc = PLAYBOOK_ART[book.slug];

  return (
    <PublicShell bgClassName="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbListSchema([
              { name: "Home", path: localizedPath("/", locale) },
              { name: "Playbooks", path: `${localizedPath("/", locale)}#playbooks` },
              { name: title, path: pagePath },
            ]),
            {
              "@type": "Article",
              headline: title,
              description,
              url: pageUrl,
              mainEntityOfPage: pageUrl,
              inLanguage: LOCALE_META[locale].hreflang,
              ...(artSrc ? { image: `${brand.url}${artSrc}` } : {}),
              publisher: organizationSchema(),
            },
          ],
        }}
      />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <IntlLink href="/#playbooks" className="text-sm font-semibold text-[var(--blue)]">
          {t("backLabel")}
        </IntlLink>
        <h1 className="mt-3 font-display text-4xl text-[var(--ink)]">{title}</h1>
        <p className="mt-3 text-[var(--body)]">{description}</p>
        {artSrc && <PageArt src={artSrc} width={1920} height={1280} priority alt={t(`items.${slug}.alt`)} />}
        {sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="font-display text-2xl text-[var(--ink)]">{s.h}</h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--body)]">{s.p}</p>
          </section>
        ))}
      </article>
      </main>
    </PublicShell>
  );
}
