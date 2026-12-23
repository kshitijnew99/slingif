"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { EmptyState, PageHead } from "@/components/dashboard/PageHead";
import { scoreLead } from "@/lib/scoring";
import { formatMoney } from "@/lib/currency";
import { readPrefs } from "@/lib/session";

export default function HomeHubPage() {
  const p = usePipeline();
  const prefs = readPrefs();
  const ranked = useMemo(
    () => p.leads.filter((l) => p.audits[l.id]).map((l) => scoreLead(l, p.audits[l.id])).sort((a, b) => b.score - a.score),
    [p.leads, p.audits],
  );
  const metas = Object.values(p.meta);
  const contacted = metas.filter((m) => m.status === "Contacted" || m.status === "Replied" || m.status === "Won").length;
  const replied = metas.filter((m) => m.status === "Replied" || m.status === "Won").length;
  const won = metas.filter((m) => m.status === "Won").length;
  const demos = metas.filter((m) => m.demoBuilt || m.demoUrl).length;
  const due = Object.entries(p.meta).filter(([, m]) => {
    if (m.status !== "Contacted" || !m.contactedAt) return false;
    return new Date().getTime() - new Date(m.contactedAt).getTime() >= 3 * 24 * 60 * 60 * 1000;
  });

  const next =
    p.leads.length === 0
      ? "Run your first scrape"
      : Object.keys(p.audits).length === 0
        ? "Audit the leads you found"
        : !p.selectedId
          ? `${Object.keys(p.audits).length} leads audited — pick a prospect`
          : due.length
            ? "Follow-up due"
            : "Draft outreach for the selected prospect";

  return (
    <div>
      <PageHead title="Home" subtitle={next} action={<Link href="/app/scrape" className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">New scrape</Link>} />
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Leads found", p.leads.length],
          ["Audited", Object.keys(p.audits).length],
          ["Demos built", demos],
          ["Contacted", contacted],
          ["Replied", replied],
          ["Won", prefs.offerPrice > 0 ? formatMoney(won * prefs.offerPrice, prefs.offerCurrency) : `${won} deals`],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-[16px] border border-[var(--line)] bg-white p-3">
            <div className="text-[11px] uppercase tracking-wide text-[var(--muted-ink)]">{label}</div>
            <div className="mt-1 font-display text-2xl text-[var(--ink)]">{value}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[16px] border border-[var(--line)] bg-white p-4">
          <h2 className="text-sm font-semibold text-[var(--ink)]">Active run</h2>
          <p className="mt-1 text-sm text-[var(--muted-ink)]">{p.niche} · {p.city}</p>
          {ranked.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--body)]">No ranked prospects yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {ranked.slice(0, 3).map((l) => (
                <li key={l.id} className="flex justify-between">
                  <Link href={`/app/leads/${l.id}`} className="font-medium text-[var(--ink)]">{l.name}</Link>
                  <span className="font-mono">{l.score}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/app/rank" className="mt-3 inline-block text-sm font-semibold text-[var(--blue)]">Open ranked prospects</Link>
        </section>
        <section className="rounded-[16px] border border-[var(--line)] bg-white p-4">
          <h2 className="text-sm font-semibold text-[var(--ink)]">Sequence</h2>
          <p className="mt-2 text-sm">Day 0 first message · Day 3 follow-up</p>
          <p className="mt-1 text-sm text-[var(--muted-ink)]">Daily limit {prefs.dailyLimit}</p>
          <Link href="/app/outreach" className="mt-3 inline-block text-sm font-semibold text-[var(--blue)]">Open outreach</Link>
        </section>
      </div>
      <section className="mt-4 rounded-[16px] border border-[var(--line)] bg-white p-4">
        <h2 className="text-sm font-semibold text-[var(--ink)]">Follow-ups due</h2>
        {due.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--muted-ink)]">No follow-ups are due. A lead marked Contacted shows here after three days.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {due.map(([id]) => (
              <li key={id}><Link href={`/app/leads/${id}`}>{p.leads.find((l) => l.id === id)?.name ?? id}</Link></li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-4">
        <h2 className="mb-2 text-sm font-semibold text-[var(--ink)]">Activity</h2>
        {p.activity.length === 0 ? (
          <EmptyState title="No activity yet" body="Scrape a niche and city. Events from this run will show here." href="/app/scrape" cta="Find leads" />
        ) : (
          <ul className="space-y-2">
            {p.activity.slice(0, 8).map((a) => (
              <li key={a.id} className="flex items-center justify-between rounded-[16px] border border-[var(--line)] bg-white px-3 py-2 text-sm">
                <span>{a.label}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${a.tone === "done" ? "bg-[var(--success-bg)] text-[var(--success-fg)]" : a.tone === "paused" ? "bg-[var(--warn-bg)] text-[var(--warn-fg)]" : "bg-[var(--pale)] text-[var(--blue)]"}`}>{a.tone}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
