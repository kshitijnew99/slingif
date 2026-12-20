import { hasLocale } from "next-intl";
import { intlRedirect } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

export default async function ContactUsRedirect({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  intlRedirect({ href: "/contact", locale });
}
