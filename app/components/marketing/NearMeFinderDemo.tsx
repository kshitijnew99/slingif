"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import seed from "@/data/leads-seed.json";
import { scoreLead } from "@/lib/scoring";
import { buildOutreach } from "@/lib/outreach";
import type { AuditResult, Lead } from "@/lib/types";

type GapFilter = "all" | "no-site" | "has-site";

export function NearMeFinderDemo() {
  const [query, setQuery] = useState("");
  const [gapFilter, setGapFilter] = useState<GapFilter>("no-site");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const leads = seed.leads as Lead[];
  const audits = seed.audits as Record<string, AuditResult>;

  const ranked = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads
      .map((lead) => scoreLead(lead, audits[lead.id]))
      .filter((lead) => {
        if (gapFilter === "no-site" && lead.audit.hasWebsite) return false;
        if (gapFilter === "has-site" && !lead.audit.hasWebsite) return false;
        if (!q) return true;
        return (
          lead.name.toLowerCase().includes(q) ||
          lead.address.toLowerCase().includes(q) ||
          lead.audit.biggestGap.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.score - a.score);
  }, [leads, audits, gapFilter, query]);

  const active = ranked.find((l) => l.id === selectedId) ?? ranked[0];
  const draft = active ? buildOutreach(active, "whatsapp", "hinglish").first : "";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--line-cool)] bg-[var(--pale)] px-4 py-3 text-sm text-[var(--ink)]">
        <strong>Sample demo data (Bandra, Mumbai dentists):</strong> Zero API keys required. Filter by missing site or weak site below, then{" "}
        <Link href="/signup" className="font-semibold text-[var(--blue)] underline">
          start free
        </Link>{" "}
        to scan your own locality.
      </div>

      <div className="grid gap-3 rounded-[20px] border border-[var(--line)] bg-white p-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="block text-sm font-semibold text-[var(--ink)]">
          Filter sample locality / business
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try Linking Road, Pali Hill, or clinic name"
            className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2 font-normal"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["no-site", "No website only"],
              ["all", "All sample leads"],
              ["has-site", "Weak / slow site"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setGapFilter(id)}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold ${
                gapFilter === id ? "bg-[var(--blue)] text-white" : "bg-[var(--cream)] text-[var(--ink)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="overflow-hidden rounded-[20px] border border-[var(--line)] bg-white">
          <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--muted-ink)]">
            <span>Sample ranked leads ({ranked.length})</span>
            <span>Score (0–100)</span>
          </div>
          <ul className="divide-y divide-[var(--line)]">
            {ranked.map((lead) => {
              const isSelected = active?.id === lead.id;
              return (
                <li key={lead.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(lead.id)}
                    className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition ${
                      isSelected ? "bg-[#eef4ff]" : "hover:bg-[#f9fbfd]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--ink)]">{lead.name}</div>
                      <div className="mt-0.5 text-xs text-[var(--muted-ink)]">
                        {lead.address} · {lead.rating?.toFixed(1)}★ ({lead.reviewsCount} reviews)
                      </div>
                      <div className="mt-1 inline-flex rounded-full bg-[var(--cream)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                        {lead.audit.hasWebsite ? "Existing site gap" : "No website"}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-bold text-[var(--blue)]">{lead.score}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {active && (
          <aside className="rounded-[20px] border border-[var(--line)] bg-white p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-ink)]">Sample audit & pitch</div>
            <h2 className="mt-1 font-display text-2xl text-[var(--ink)]">{active.name}</h2>
            <p className="mt-2 text-sm text-[var(--body)]">{active.audit.biggestGap}</p>
            <div className="mt-3 rounded-xl bg-[var(--cream)] p-3 text-sm">
              <div className="font-semibold text-[var(--ink)]">
                Sample estimate (Bandra, INR): ₹{active.audit.estLostRevenuePerMonth.toLocaleString("en-IN")} / month
              </div>
              <div className="text-xs text-[var(--muted-ink)]">Sales estimate, not measured revenue (sample data).</div>
            </div>
            <div className="mt-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-ink)]">WhatsApp draft preview</div>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-[var(--line)] bg-[#f9fbfd] p-3 text-xs leading-relaxed text-[var(--body)]">
                {draft}
              </pre>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/demo" className="rounded-full border border-[var(--line-cool)] px-4 py-2 text-xs font-semibold text-[var(--ink)]">
                Full 5-step demo
              </Link>
              <Link href="/signup" className="rounded-full bg-[var(--blue)] px-4 py-2 text-xs font-semibold text-white">
                Scan your own city →
              </Link>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
