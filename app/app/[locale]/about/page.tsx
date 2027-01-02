import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { IntlLink } from "@/i18n/navigation";
import { localizedPath, routing, type Locale } from "@/i18n/routing";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { localizedPageMeta } from "@/lib/page-meta";
import { PageArt } from "@/components/marketing/PageArt";
import { JsonLd, breadcrumbListSchema, organizationSchema } from "@/components/marketing/SeoPageBlocks";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return localizedPageMeta(params, "about", "/about");
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "aboutPage" });

  return (
    <PublicShell bgClassName="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organizationSchema(),
            breadcrumbListSchema([
              { name: "Home", path: localizedPath("/", locale) },
              { name: t("title"), path: localizedPath("/about", locale) },
            ]),
          ],
        }}
      />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-4">{t("p1")}</p>
        <PageArt src="/brand/page-about.webp" width={1024} height={559} priority alt={t("alt")} />
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">{t("h1")}</h2>
        <p className="mt-2">{t("p2")}</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">{t("h2")}</h2>
        <p className="mt-2">{t("p3")}</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">{t("h3")}</h2>
        <p className="mt-2">{t("p4")}</p>
        <p className="mt-6">
          <IntlLink href="/contact" className="font-semibold text-[var(--blue)]">{t("contactUs")}</IntlLink>
          {" · "}
          <Link href="/signup" className="font-semibold text-[var(--blue)]">{t("startFree")}</Link>
        </p>
      </article>
      </main>
    </PublicShell>
  );
}
