import { defineRouting } from "next-intl/routing";

export const LOCALES = ["en", "es", "ja", "fr", "de", "pt", "ko", "it"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_META: Record<
  Locale,
  { nativeName: string; short: string; htmlLang: string; hreflang: string; ogLocale: string; numberLocale: string }
> = {
  en: { nativeName: "English", short: "EN", htmlLang: "en-IN", hreflang: "en", ogLocale: "en_IN", numberLocale: "en-IN" },
  es: { nativeName: "Español", short: "ES", htmlLang: "es", hreflang: "es", ogLocale: "es_ES", numberLocale: "es-ES" },
  ja: { nativeName: "日本語", short: "JA", htmlLang: "ja", hreflang: "ja", ogLocale: "ja_JP", numberLocale: "ja-JP" },
  fr: { nativeName: "Français", short: "FR", htmlLang: "fr", hreflang: "fr", ogLocale: "fr_FR", numberLocale: "fr-FR" },
  de: { nativeName: "Deutsch", short: "DE", htmlLang: "de", hreflang: "de", ogLocale: "de_DE", numberLocale: "de-DE" },
  pt: { nativeName: "Português", short: "PT", htmlLang: "pt-BR", hreflang: "pt-BR", ogLocale: "pt_BR", numberLocale: "pt-BR" },
  ko: { nativeName: "한국어", short: "KO", htmlLang: "ko", hreflang: "ko", ogLocale: "ko_KR", numberLocale: "ko-KR" },
  it: { nativeName: "Italiano", short: "IT", htmlLang: "it", hreflang: "it", ogLocale: "it_IT", numberLocale: "it-IT" },
};

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
  alternateLinks: false,
});

export function isAppLocale(value: string | undefined): value is Locale {
  return Boolean(value && (LOCALES as readonly string[]).includes(value));
}

export function localizedPath(path: string, locale: Locale): string {
  const normalized = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  if (locale === routing.defaultLocale) return normalized || "/";
  return `/${locale}${normalized}`;
}
