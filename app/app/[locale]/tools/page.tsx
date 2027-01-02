import Link from "next/link";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { IntlLink } from "@/i18n/navigation";
import { localizedPath, routing, type Locale } from "@/i18n/routing";
import { localizedPageMeta } from "@/lib/page-meta";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { JsonLd, breadcrumbListSchema } from "@/components/marketing/SeoPageBlocks";

const TOOL_IMAGES: Record<string, string> = {
  "website-audit": "/brand/tool-website-audit.webp",
  "lost-revenue-calculator": "/brand/tool-lost-revenue.webp",
  "pitch-generator": "/brand/tool-pitch-generator.webp",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  return localizedPageMeta(params, "tools", "/tools");
}

export default async function ToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "toolsPage" });
  const cards = t.raw("cards") as Array<{ slug: string; title: string; body: string; alt: string }>;

  return (
    <PublicShell bgClassName="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbListSchema([
              { name: "Home", path: localizedPath("/", locale) },
              { name: t("title"), path: localizedPath("/tools", locale) },
            ]),
          ],
        }}
      />
      <main>
      <div className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-[var(--body)]">{t("body")}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {cards.map((c) => (
            <IntlLink key={c.slug} href={`/tools/${c.slug}`} className="overflow-hidden rounded-[20px] border border-[#E5E7EB] bg-white">
              <div className="flex h-[220px] items-center justify-center bg-[#eef2f6]">
                <img src={TOOL_IMAGES[c.slug] ?? "/brand/tool-website-audit.webp"} alt={c.alt} width={1024} height={682} loading="lazy" decoding="async" className="h-full w-full object-contain" />
              </div>
              <div className="px-6 pb-6 pt-5">
                <h2 className="text-[1.35rem] font-semibold leading-snug text-[#111827]">{c.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">{c.body}</p>
              </div>
            </IntlLink>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-4 text-sm font-semibold text-[var(--blue)]">
          <Link href="/tools/businesses-near-me-without-website" className="hover:underline">
            Businesses without websites near me (sample finder) →
          </Link>
          <Link href="/small-business-lead-generation" className="hover:underline">
            Small business lead generation →
          </Link>
          <Link href="/local-business-leads" className="hover:underline">
            Local business leads →
          </Link>
        </div>
        <div className="mt-10 rounded-[20px] bg-[var(--pale)] p-6">
          <h2 className="font-display text-2xl text-[var(--ink)]">{t("ctaTitle")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--body)]">{t("ctaBody")}</p>
          <Link href="/signup" className="mt-4 inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
            {t("startFree")}
          </Link>
        </div>
      </div>
      </main>
    </PublicShell>
  );
}
