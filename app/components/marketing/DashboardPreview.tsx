"use client";

import { useMemo, useState } from "react";
import seed from "@/data/leads-seed.json";
import { scoreLead } from "@/lib/scoring";
import type { Lead, AuditResult } from "@/lib/types";
import { BrandLockup } from "@/components/marketing/BrandLockup";

const TABS = ["Home", "Scrape", "Audit & Rank", "Build", "Outreach"] as const;

export function DashboardPreview() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Home");
  const leads = seed.leads as Lead[];
  const audits = seed.audits as Record<string, AuditResult>;
  const ranked = useMemo(
    () => leads.map((l) => scoreLead(l, audits[l.id])).sort((a, b) => b.score - a.score),
    [leads, audits],
  );
  const top = ranked[0];

  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--line-cool)] bg-white shadow-soft">
      <div className="flex min-h-[420px] flex-col md:flex-row">
        <aside className="hidden w-[180px] shrink-0 border-r border-[var(--line-cool)] bg-white p-3 md:block">
          <div className="px-2 py-2 text-xs font-bold text-[var(--ink)]"><BrandLockup markClassName="h-4 w-4" /></div>
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`mt-1 w-full rounded-full px-3 py-2 text-left text-xs font-semibold ${
                tab === t ? "bg-[var(--pale)] text-[var(--blue)]" : "text-[var(--muted-ink)]"
              }`}
            >
              {t}
            </button>
          ))}
        </aside>
        <div className="flex-1 p-4">
          <div className="mb-3 flex flex-wrap gap-2 md:hidden" role="tablist" aria-label="Preview tabs">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${tab === t ? "bg-[var(--pale)] text-[var(--blue)]" : "bg-[var(--cream)]"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-[var(--ink)]">{tab}</div>
              <div className="text-xs text-[var(--muted-ink)]">Sample Bandra dentist run</div>
            </div>
            <span className="rounded-full bg-[var(--success-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--success-fg)]">Demo data</span>
          </div>
          {tab === "Home" && (
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ["Leads found", String(leads.length)],
                ["Audited", String(Object.keys(audits).length)],
                ["Top score", String(top?.score ?? 0)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-[var(--line)] p-3">
                  <div className="text-[11px] uppercase tracking-wide text-[var(--muted-ink)]">{k}</div>
                  <div className="mt-1 font-display text-2xl text-[var(--ink)]">{v}</div>
                </div>
              ))}
              <div className="rounded-2xl border border-[var(--line)] p-3 sm:col-span-3">
                <div className="text-xs font-semibold text-[var(--ink)]">Activity</div>
                <div className="mt-2 space-y-2 text-xs text-[var(--body)]">
                  <div className="flex justify-between"><span>Scraped {leads.length} dentists in Bandra</span><span className="rounded-full bg-[var(--pale)] px-2 text-[var(--blue)]">Queued</span></div>
                  <div className="flex justify-between"><span>Audited website gaps</span><span className="rounded-full bg-[var(--success-bg)] px-2 text-[var(--success-fg)]">Done</span></div>
                  <div className="flex justify-between"><span>Top prospect: {top?.name}</span><span className="rounded-full bg-[var(--warn-bg)] px-2 text-[var(--warn-fg)]">Pick</span></div>
                </div>
              </div>
            </div>
          )}
          {tab === "Scrape" && (
            <ul className="divide-y divide-[var(--line)] text-sm">
              {leads.slice(0, 6).map((l) => (
                <li key={l.id} className="flex justify-between py-2">
                  <span className="font-medium text-[var(--ink)]">{l.name}</span>
                  <span className="text-xs text-[var(--muted-ink)]">{l.website ? "Has site" : "No site"}</span>
                </li>
              ))}
            </ul>
          )}
          {tab === "Audit & Rank" && (
            <ul className="space-y-2">
              {ranked.slice(0, 5).map((l) => (
                <li key={l.id} className="rounded-xl border border-[var(--line)] p-2 text-sm">
                  <div className="flex justify-between font-medium text-[var(--ink)]">
                    <span>{l.name}</span>
                    <span>{l.score}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--cream)]">
                    <div className="h-full bg-[var(--blue)]" style={{ width: `${l.score}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {tab === "Build" && top && (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--cream)] p-4">
              <div className="text-xs uppercase tracking-wide text-[var(--muted-ink)]">Preview for {top.name}</div>
              <div className="mt-2 font-display text-2xl text-[var(--ink)]">Book on WhatsApp</div>
              <p className="mt-2 text-sm text-[var(--body)]">{top.rating}★ · {top.reviewsCount} reviews · {top.city}</p>
            </div>
          )}
          {tab === "Outreach" && top && (
            <pre className="whitespace-pre-wrap rounded-2xl border border-[var(--line)] bg-[var(--cream)] p-3 text-xs leading-relaxed text-[var(--body)]">
{`Hi there

${top.city} mein dentist options dekh raha tha aur aapki ${top.name} sabse top ratings mein aayi — ${top.rating}★ aur ${top.reviewsCount}+ reviews

Ek baat noticed ki: ${top.audit.biggestGap}

Live demo dekhiye (30 seconds):
[your-demo-link]`}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
