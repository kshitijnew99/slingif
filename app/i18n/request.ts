import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing, type Locale } from "./routing";

const MESSAGE_LOADERS: Record<Locale, () => Promise<{ default: Record<string, unknown> }>> = {
  en: () => import("../messages/en.json"),
  es: () => import("../messages/es.json"),
  ja: () => import("../messages/ja.json"),
  fr: () => import("../messages/fr.json"),
  de: () => import("../messages/de.json"),
  pt: () => import("../messages/pt.json"),
  ko: () => import("../messages/ko.json"),
  it: () => import("../messages/it.json"),
};

export async function loadMessages(locale: Locale) {
  return (await MESSAGE_LOADERS[locale]()).default;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale: Locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return {
    locale,
    messages: await loadMessages(locale),
  };
});
