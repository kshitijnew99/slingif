"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { convertInrEstimate, CURRENCY_OPTIONS, formatMoney, type OfferCurrency } from "@/lib/currency";
import { estimateLostRevenuePerMonth } from "@/lib/revenue";

export function CalculatorForm() {
  const t = useTranslations("toolsPage.calculator");
  const niches = t.raw("niches") as string[];
  const [reviews, setReviews] = useState(80);
  const [hasWebsite, setHasWebsite] = useState(false);
  const [niche, setNiche] = useState(niches[0] ?? "Dentist");
  const [currency, setCurrency] = useState<OfferCurrency>("USD");
  const value = useMemo(() => estimateLostRevenuePerMonth(reviews, hasWebsite), [reviews, hasWebsite]);

  return (
    <div className="rounded-[20px] border border-[var(--line)] bg-white p-5">
      <label className="block text-sm font-semibold text-[var(--ink)]">
        {t("reviewsLabel")}
        <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" type="number" min={0} value={reviews} onChange={(e) => setReviews(Number(e.target.value))} />
      </label>
      <label className="mt-4 flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
        <input type="checkbox" checked={hasWebsite} onChange={(e) => setHasWebsite(e.target.checked)} />
        {t("hasWebsiteLabel")}
      </label>
      <label className="mt-4 block text-sm font-semibold text-[var(--ink)]">
        {t("nicheLabel")}
        <select className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={niche} onChange={(e) => setNiche(e.target.value)}>
          {niches.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label className="mt-4 block text-sm font-semibold text-[var(--ink)]">
        Currency
        <select className="mt-1 w-full rounded-xl border border-[var(--line-cool)] bg-white px-3 py-2" value={currency} onChange={(e) => setCurrency(e.target.value as OfferCurrency)}>
          {CURRENCY_OPTIONS.map((c) => (
            <option key={c.code} value={c.code}>{c.label}</option>
          ))}
        </select>
      </label>
      <p className="mt-2 text-xs text-[var(--muted-ink)]">{t("nicheNote")}</p>
      <div className="mt-5 rounded-2xl bg-[var(--pale)] p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-ink)]">{t("estPrefix")} {niche}</div>
        <div className="font-display text-4xl text-[var(--ink)]">{formatMoney(convertInrEstimate(value, currency), currency)}</div>
        <p className="mt-2 text-sm text-[var(--body)]">{t("disclaimer")}</p>
      </div>
      <Link href="/signup" className="mt-4 inline-flex rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
        {t("startFree")}
      </Link>
    </div>
  );
}
