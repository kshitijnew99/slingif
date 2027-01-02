import { hasLocale } from "next-intl";
import { permanentRedirect } from "next/navigation";
import { localizedPath, routing, type Locale } from "@/i18n/routing";

export default async function PrivacyPolicyRedirect({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  permanentRedirect(localizedPath("/privacy", locale));
}
