"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import seed from "@/data/leads-seed.json";
import { scoreLead } from "@/lib/scoring";
import { buildOutreach } from "@/lib/outreach";
import { demoSiteHtml } from "@/lib/buildPrompt";
import type { AuditResult, Lead } from "@/lib/types";

export function DemoWalkthrough() {
  const t = useTranslations("demoPage");
  const steps = t.raw("steps") as string[];
  const [step, setStep] = useState(0);
  const leads = seed.leads as Lead[];
  const audits = seed.audits as Record<string, AuditResult>;
  const ranked = useMemo(() => leads.map((l) => scoreLead(l, audits[l.id])).sort((a, b) => b.score - a.score), [leads, audits]);
  const top = ranked[0];
  const draft = top ? buildOutreach(top, "whatsapp", "hinglish").first : "";

  return (
    <div>
      <div className="sticky top-20 z-20 mb-4 rounded-2xl border border-[var(--line-cool)] bg-[var(--pale)] px-4 py-3 text-sm text-[var(--ink)]">
        {t("banner")}{" "}
        <Link href="/signup" className="font-semibold text-[var(--blue)]">
          {t("startFree")}
        </Link>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <button key={s} type="button" onClick={() => setStep(i)} className={`rounded-full px-3 py-1 text-sm font-semibold ${step === i ? "bg-[var(--blue)] text-white" : "bg-white ring-1 ring-[var(--line)]"}`}>
            {s}
          </button>
        ))}
      </div>
      {step === 0 && (
        <ul className="divide-y divide-[var(--line)] rounded-[20px] border border-[var(--line)] bg-white">
          {leads.map((l) => (
            <li key={l.id} className="flex justify-between px-4 py-3 text-sm">
              <span className="font-medium">{l.name}</span>
              <span className="text-[var(--muted-ink)]">{l.website ? t("hasSite") : t("noSite")} · {l.reviewsCount} {t("reviewsSuffix")}</span>
            </li>
          ))}
        </ul>
      )}
      {step === 1 && (
        <div className="grid gap-3 md:grid-cols-2">
          {leads.map((l) => (
            <article key={l.id} className="rounded-[16px] border border-[var(--line)] bg-white p-4 text-sm">
              <div className="font-semibold">{l.name}</div>
              <p className="mt-2 text-[var(--body)]">{audits[l.id]?.biggestGap}</p>
              <p className="mt-2 font-semibold">₹{audits[l.id]?.estLostRevenuePerMonth.toLocaleString("en-IN")} {t("estSuffix")} (Bandra sample)</p>
            </article>
          ))}
        </div>
      )}
      {step === 2 && (
        <ol className="space-y-2">
          {ranked.map((l, i) => (
            <li key={l.id} className="flex justify-between rounded-[16px] border border-[var(--line)] bg-white px-4 py-3 text-sm">
              <span>{i + 1}. {l.name}</span>
              <span className="font-mono">{l.score}</span>
            </li>
          ))}
        </ol>
      )}
      {step === 3 && top && (
        <iframe title={t("iframeTitle")} sandbox="allow-scripts" className="h-[480px] w-full rounded-[20px] border border-[var(--line)] bg-white" srcDoc={demoSiteHtml(top)} />
      )}
      {step === 4 && <pre className="whitespace-pre-wrap rounded-[20px] border border-[var(--line)] bg-white p-4 text-sm">{draft}</pre>}
    </div>
  );
}
