import { hasLocale } from "next-intl";
import { intlRedirect } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

export default async function TermsAndConditionsRedirect({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  intlRedirect({ href: "/terms", locale });
}
