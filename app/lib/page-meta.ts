import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LOCALE_META, LOCALES, localizedPath, routing, type Locale } from "@/i18n/routing";
import { brand } from "@/lib/brand";
import { SITE_NAME } from "@/lib/site";

export function hreflangLanguages(path: string, englishOnly = false): Record<string, string> {
  const enUrl = `${brand.url}${localizedPath(path, "en") === "/" ? "" : localizedPath(path, "en")}`;
  if (englishOnly) {
    return { "x-default": enUrl, en: enUrl };
  }
  const entries: Record<string, string> = {
    "x-default": enUrl,
  };
  for (const locale of LOCALES) {
    const locPath = localizedPath(path, locale);
    entries[LOCALE_META[locale].hreflang] = `${brand.url}${locPath === "/" ? "" : locPath}`;
  }
  return entries;
}

type PageMetaOptions = {
  index?: boolean;
  locale?: Locale;
  keywords?: string[];
  rawTitle?: boolean;
  englishOnly?: boolean;
};

export function pageMeta(
  title: string,
  description: string,
  path: string,
  options: boolean | PageMetaOptions = true,
): Metadata {
  const opts: PageMetaOptions = typeof options === "boolean" ? { index: options } : options;
  const index = opts.index ?? true;
  const locale: Locale = opts.locale ?? "en";
  const fullTitle = opts.rawTitle ? title : `${title} · ${SITE_NAME}`;
  const locPath = localizedPath(path, locale);
  const canonical = `${brand.url}${locPath === "/" ? "" : locPath}`;
  const currentOgLocale = LOCALE_META[locale].ogLocale;
  const alternateLocale = opts.englishOnly
    ? []
    : LOCALES.filter((l) => l !== locale).map((l) => LOCALE_META[l].ogLocale);

  return {
    title: opts.rawTitle ? { absolute: title } : title,
    description,
    ...(opts.keywords?.length ? { keywords: opts.keywords } : {}),
    ...(index
      ? {
          alternates: {
            canonical,
            languages: hreflangLanguages(path, opts.englishOnly),
          },
        }
      : {}),
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: currentOgLocale,
      alternateLocale,
      url: canonical,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [{ url: brand.ogImage, width: 1200, height: 630, alt: `${brand.name}: ${brand.tagline}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [brand.ogImage],
    },
  };
}

export async function localizedPageMeta(
  params: Promise<{ locale: string }>,
  key: "home" | "about" | "contact" | "demo" | "tools" | "websiteAudit" | "calculator" | "pitchGenerator" | "privacy" | "terms",
  path: string,
  rawTitle = false,
): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "meta" });
  const rawKeywords = t.raw(`${key}.keywords`);
  const keywords = Array.isArray(rawKeywords) ? (rawKeywords as string[]) : undefined;
  return pageMeta(t(`${key}.title`), t(`${key}.description`), path, {
    locale,
    keywords,
    rawTitle,
  });
}
