import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { IntlLink } from "@/i18n/navigation";
import { localizedPath, routing, type Locale } from "@/i18n/routing";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { localizedPageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { ContactForm } from "@/components/marketing/ContactForm";
import { PageArt } from "@/components/marketing/PageArt";
import { JsonLd, breadcrumbListSchema } from "@/components/marketing/SeoPageBlocks";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return localizedPageMeta(params, "contact", "/contact");
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "contactPage" });

  return (
    <PublicShell bgClassName="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbListSchema([
              { name: "Home", path: localizedPath("/", locale) },
              { name: t("title"), path: localizedPath("/contact", locale) },
            ]),
          ],
        }}
      />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-4">
          {t("introBefore")}{" "}
          <a href={`mailto:${brand.contactEmail}`} className="font-semibold text-[var(--blue)]">
            {brand.contactEmail}
          </a>
          . {t("introAfter")}
        </p>
        <PageArt src="/brand/page-contact.jpg" width={1024} height={559} priority alt={t("alt")} />
        <ContactForm />
        <p className="mt-6 text-sm">
          {t("readBefore")} <IntlLink href="/privacy" className="font-semibold text-[var(--blue)]">{t("privacy")}</IntlLink>
          {" "}{t("and")}{" "}
          <IntlLink href="/terms" className="font-semibold text-[var(--blue)]">{t("terms")}</IntlLink>
          {" "}{t("beforeSending")}
        </p>
      </article>
      </main>
    </PublicShell>
  );
}
