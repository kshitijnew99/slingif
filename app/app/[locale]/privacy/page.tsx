import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { localizedPageMeta } from "@/lib/page-meta";
import { PageArt } from "@/components/marketing/PageArt";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return localizedPageMeta(params, "privacy", "/privacy");
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "privacyPage" });
  const sections = t.raw("sections") as Array<{ h: string; p: string }>;

  return (
    <PublicShell bgClassName="bg-white">
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">{t("updated")}</p>
        <PageArt src="/brand/page-privacy.webp" alt={t("alt")} />
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">{s.h}</h2>
            <p className="mt-2">{s.p}</p>
          </section>
        ))}
      </article>
    </PublicShell>
  );
}
