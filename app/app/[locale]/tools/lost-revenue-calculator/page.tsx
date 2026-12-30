import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { localizedPageMeta } from "@/lib/page-meta";
import { CalculatorForm } from "@/components/marketing/CalculatorForm";
import { PageArt } from "@/components/marketing/PageArt";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return localizedPageMeta(params, "calculator", "/tools/lost-revenue-calculator");
}

export default async function CalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "toolsPage.calculator" });

  return (
    <PublicShell bgClassName="bg-white">
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-3 text-sm text-[var(--body)]">{t("body")}</p>
        <PageArt src="/brand/page-lost-revenue.webp" alt={t("alt")} />
        <div className="mt-6">
          <CalculatorForm />
        </div>
      </div>
    </PublicShell>
  );
}
