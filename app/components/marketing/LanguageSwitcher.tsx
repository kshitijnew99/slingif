"use client";

import { usePathname } from "next/navigation";
import { ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { LOCALE_META, LOCALES, localizedPath, type Locale } from "@/i18n/routing";

const NON_LOCALIZED_PREFIXES = [
  "/login",
  "/signup",
  "/sign-in",
  "/sign-up",
  "/onboarding",
  "/app",
  "/verify-error",
  "/pricing",
  "/refund-policy",
  "/small-business-lead-generation",
  "/local-business-leads",
  "/tools/businesses-near-me-without-website",
  "/without-website",
  "/playbooks/how-to-find-businesses-without-websites",
  "/playbooks/how-to-get-web-design-clients",
];

function stripLocalePrefix(pathname: string): string {
  if (!pathname) return "/";
  for (const loc of LOCALES) {
    if (pathname === `/${loc}`) return "/";
    if (pathname.startsWith(`/${loc}/`)) return pathname.slice(loc.length + 1);
  }
  return pathname;
}

function safeMarketingHref(rawPathname: string): string {
  const pathname = stripLocalePrefix(rawPathname);
  if (!pathname) return "/";
  return NON_LOCALIZED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ? "/" : pathname;
}

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale() as Locale;
  const rawPathname = usePathname();
  const t = useTranslations("chrome.nav");
  const target = safeMarketingHref(rawPathname);

  return (
    <div className={`relative inline-flex shrink-0 items-center ${className}`}>
      <Globe className="pointer-events-none absolute start-2.5 h-3.5 w-3.5 text-[#5c6b7e]" aria-hidden="true" />
      <select
        aria-label={t("languageLabel")}
        value={locale}
        onChange={(e) => {
          const next = e.target.value as Locale;
          window.location.assign(localizedPath(target, next));
        }}
        className="h-9 cursor-pointer appearance-none rounded-full border border-[#dce6f2] bg-[#f8fbff] pe-7 ps-7 text-xs font-semibold text-[#171717] transition hover:border-[#b9cde6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)]"
      >
        {LOCALES.map((loc) => (
          <option key={loc} value={loc}>
            {LOCALE_META[loc].nativeName}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-2 h-3.5 w-3.5 text-[#5c6b7e]" aria-hidden="true" />
    </div>
  );
}

export function FooterLanguageLinks() {
  const locale = useLocale() as Locale;
  const rawPathname = usePathname();
  const t = useTranslations("chrome.footer");
  const target = safeMarketingHref(rawPathname);

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#4b5563]">
      <span className="font-semibold text-[#111827]">{t("languageHeading")}:</span>
      {LOCALES.map((loc) => {
        const active = loc === locale;
        return (
          <a
            key={loc}
            href={localizedPath(target, loc)}
            hrefLang={LOCALE_META[loc].hreflang}
            lang={LOCALE_META[loc].htmlLang}
            aria-current={active ? "page" : undefined}
            className={`transition ${active ? "font-semibold text-[#0b6bff] underline underline-offset-4" : "text-[#374151] hover:text-[#0b6bff]"}`}
          >
            {LOCALE_META[loc].nativeName}
          </a>
        );
      })}
    </div>
  );
}
