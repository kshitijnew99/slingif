"use client";

import { useTranslations } from "next-intl";
import { IntlLink } from "@/i18n/navigation";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PageArt } from "@/components/marketing/PageArt";

export default function ErrorPage({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const t = useTranslations("chrome.error");
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted-ink)]">{t("badge")}</p>
        <h1 className="mt-2 font-display text-4xl text-[var(--ink)]">{t("title")}</h1>
        <p className="mt-3 text-[var(--body)]">{t("body")}</p>
        <PageArt src="/brand/page-500.jpg" alt="A clay figure repairing a broken server beside a 500 sign" />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white"
          >
            {t("retry")}
          </button>
          <IntlLink href="/" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
            {t("home")}
          </IntlLink>
          <IntlLink href="/contact" className="rounded-full border border-[var(--line-cool)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)]">
            {t("contact")}
          </IntlLink>
        </div>
      </div>
    </PublicShell>
  );
}
