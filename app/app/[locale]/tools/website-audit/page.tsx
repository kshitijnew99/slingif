import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LOCALE_META, localizedPath, routing, type Locale } from "@/i18n/routing";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { localizedPageMeta } from "@/lib/page-meta";
import { AuditForm } from "@/components/marketing/AuditForm";
import { PageArt } from "@/components/marketing/PageArt";
import { JsonLd, breadcrumbListSchema } from "@/components/marketing/SeoPageBlocks";
import { brand } from "@/lib/brand";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return localizedPageMeta(params, "websiteAudit", "/tools/website-audit");
}

export default async function AuditToolPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "toolsPage.audit" });
  const tTools = await getTranslations({ locale, namespace: "toolsPage" });
  const pagePath = localizedPath("/tools/website-audit", locale);

  return (
    <PublicShell bgClassName="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbListSchema([
              { name: "Home", path: localizedPath("/", locale) },
              { name: tTools("title"), path: localizedPath("/tools", locale) },
              { name: t("title"), path: pagePath },
            ]),
            {
              "@type": "WebApplication",
              name: t("title"),
              url: `${brand.url}${pagePath}`,
              inLanguage: LOCALE_META[locale].hreflang,
              applicationCategory: "UtilityApplication",
              description: t("body"),
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
            },
          ],
        }}
      />
      <main>
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-3 text-sm text-[var(--body)]">{t("body")}</p>
        <PageArt src="/brand/page-website-audit.webp" width={1920} height={1280} priority alt={t("alt")} />
        <div className="mt-6">
          <AuditForm />
        </div>
      </div>
      </main>
    </PublicShell>
  );
}
