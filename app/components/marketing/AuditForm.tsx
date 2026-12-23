"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { convertInrEstimate, CURRENCY_OPTIONS, formatMoney, type OfferCurrency } from "@/lib/currency";
import type { AuditResult } from "@/lib/types";

export function AuditForm() {
  const t = useTranslations("toolsPage.audit");
  const [url, setUrl] = useState("https://bandradental.in");
  const [currency, setCurrency] = useState<OfferCurrency>("USD");
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    setError("");
    try {
      const lead = {
        id: `tool-${Date.now()}`,
        name: url,
        category: "business",
        address: "",
        city: "",
        website: url,
        lat: 19.06,
        lng: 72.83,
        reviewsCount: 30,
      };
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lead }),
      });
      const data = (await res.json()) as { audit?: AuditResult; error?: string };
      if (!res.ok || !data.audit) throw new Error(data.error ?? t("errorFallback"));
      setAudit(data.audit);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-[20px] border border-[var(--line)] bg-white p-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
        <label className="block text-sm font-semibold text-[var(--ink)]">
          {t("urlLabel")}
          <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={url} onChange={(e) => setUrl(e.target.value)} />
        </label>
        <label className="block text-sm font-semibold text-[var(--ink)]">
          Currency
          <select className="mt-1 w-full rounded-xl border border-[var(--line-cool)] bg-white px-3 py-2" value={currency} onChange={(e) => setCurrency(e.target.value as OfferCurrency)}>
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
          </select>
        </label>
      </div>
      <button type="button" onClick={run} disabled={loading || !url} className="mt-4 rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {loading ? t("runningBtn") : t("runBtn")}
      </button>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      {audit && (
        <div className="mt-5 rounded-2xl bg-[var(--cream)] p-4 text-sm">
          <p>{t("pageSpeed")} {audit.pageSpeedScore || t("notMeasured")}</p>
          <p className="mt-1">{t("loadTime")} {audit.loadTimeMs ? `${(audit.loadTimeMs / 1000).toFixed(1)}s` : t("notMeasured")}</p>
          <p className="mt-2">{audit.biggestGap}</p>
          <ul className="mt-2 list-disc pl-5">
            {audit.gaps.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
          <p className="mt-2 font-semibold">{t("estPrefix")} {formatMoney(convertInrEstimate(audit.estLostRevenuePerMonth, currency), currency)} {t("estSuffix")}</p>
          <p className="text-xs text-[var(--muted-ink)]">{t("disclaimer")}</p>
        </div>
      )}
      <div>
        <Link href="/signup" className="mt-4 inline-flex rounded-full border border-[var(--line-cool)] px-4 py-2 text-sm font-semibold">
          {t("startFree")}
        </Link>
      </div>
    </div>
  );
}
