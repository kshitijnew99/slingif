import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { localizedPath, routing, type Locale } from "@/i18n/routing";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { localizedPageMeta } from "@/lib/page-meta";
import { PitchForm } from "@/components/marketing/PitchForm";
import { PageArt } from "@/components/marketing/PageArt";
import { JsonLd, breadcrumbListSchema } from "@/components/marketing/SeoPageBlocks";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return localizedPageMeta(params, "pitchGenerator", "/tools/pitch-generator");
}

export default async function PitchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "toolsPage.pitch" });
  const tTools = await getTranslations({ locale, namespace: "toolsPage" });

  return (
    <PublicShell bgClassName="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbListSchema([
              { name: "Home", path: localizedPath("/", locale) },
              { name: tTools("title"), path: localizedPath("/tools", locale) },
              { name: t("title"), path: localizedPath("/tools/pitch-generator", locale) },
            ]),
          ],
        }}
      />
      <main>
      <div className="mx-auto max-w-[960px] px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-3 text-sm text-[var(--body)]">{t("body")}</p>
        <PageArt src="/brand/page-pitch-generator.webp" width={1920} height={1280} priority alt={t("alt")} />
        <div className="mt-6">
          <PitchForm />
        </div>
      </div>
      </main>
    </PublicShell>
  );
}
