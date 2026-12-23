"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { usePipeline, type LeadStatus } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
import { scoreLead } from "@/lib/scoring";
import { buildOutreach } from "@/lib/outreach";
import { formatLeadEstimate } from "@/lib/currency";
import { readPrefs } from "@/lib/session";

const STATUSES: LeadStatus[] = ["New", "Contacted", "Replied", "Won", "Lost"];

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const p = usePipeline();
  const lead = p.leads.find((l) => l.id === id);
  const audit = lead ? p.audits[lead.id] : undefined;
  const ranked = useMemo(() => (lead && audit ? scoreLead(lead, audit) : null), [lead, audit]);
  const meta = p.meta[id] ?? { status: "New" as const, demoUrl: "", demoBuilt: false, timeline: [] };
  const [url, setUrl] = useState(meta.demoUrl);

  if (!lead) {
    return (
      <div className="rounded-[20px] border border-[var(--line)] bg-white p-8">
        <h1 className="font-display text-2xl">Lead not found</h1>
        <p className="mt-2 text-sm text-[var(--body)]">This id is not in the current run.</p>
        <Link href="/app/rank" className="mt-4 inline-block text-sm font-semibold text-[var(--blue)]">Back to rank</Link>
      </div>
    );
  }

  const prefs = readPrefs();
  const draft = ranked
    ? buildOutreach(ranked, "whatsapp", prefs.language, {
        offerPrice: prefs.offerPrice,
        offerCurrency: prefs.offerCurrency,
        senderName: prefs.name,
      }).first.replace("[your-demo-link]", meta.demoUrl || "[your-demo-link]")
    : "";

  return (
    <div>
      <Link href="/app/rank" className="mb-3 inline-block text-sm font-semibold text-[var(--blue)]">Back to rank</Link>
      <PageHead title={lead.name} subtitle={`${lead.category} · ${lead.address}`} />
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[16px] border border-[var(--line)] bg-white p-4 text-sm">
          <p>{lead.phone ?? "No phone"}</p>
          <p>{lead.whatsapp ? "WhatsApp available" : "No WhatsApp"}</p>
          <p>{lead.email ?? "No email"}</p>
          <p>{lead.website || "No website"}</p>
          <p className="mt-2">{lead.rating}★ · {lead.reviewsCount} reviews</p>
        </section>
        <section className="rounded-[16px] border border-[var(--line)] bg-white p-4 text-sm">
          {audit ? (
            <>
              <p>PageSpeed {audit.pageSpeedScore || "—"}</p>
              <p className="mt-2">{audit.biggestGap}</p>
              <p className="mt-2 font-semibold">{formatLeadEstimate(audit.estLostRevenuePerMonth, lead, prefs.offerCurrency)} / month estimate</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {audit.gaps.map((g) => <span key={g} className="rounded-full bg-[var(--cream)] px-2 py-0.5 text-xs">{g}</span>)}
              </div>
            </>
          ) : (
            <p>Not audited yet.</p>
          )}
        </section>
      </div>
      {ranked && (
        <section className="mt-4 rounded-[16px] border border-[var(--line)] bg-white p-4">
          <h2 className="text-sm font-semibold">Score {ranked.score}</h2>
          {Object.entries(ranked.scoreBreakdown).map(([k, v]) => (
            <div key={k} className="mt-2">
              <div className="flex justify-between text-xs"><span>{k}</span><span>{v}</span></div>
              <div className="mt-1 h-1.5 rounded-full bg-[var(--cream)]"><div className="h-full rounded-full bg-[var(--blue)]" style={{ width: `${Math.min(100, (v / 25) * 100)}%` }} /></div>
            </div>
          ))}
        </section>
      )}
      <section className="mt-4 rounded-[16px] border border-[var(--line)] bg-white p-4">
        <label className="block text-sm font-semibold">
          Demo URL
          <input className="mt-1 w-full rounded-xl border border-[var(--line-cool)] px-3 py-2" value={url} onChange={(e) => setUrl(e.target.value)} />
        </label>
        <button type="button" className="mt-2 rounded-full bg-[var(--blue)] px-3 py-1 text-sm font-semibold text-white" onClick={() => p.updateMeta(lead.id, { demoUrl: url, demoBuilt: Boolean(url) || meta.demoBuilt })}>
          Save demo URL
        </button>
        <p className="mt-2 text-xs text-[var(--muted-ink)]">{meta.demoUrl ? `Saved: ${meta.demoUrl}` : "No demo URL saved yet."}</p>
      </section>
      <section className="mt-4 rounded-[16px] border border-[var(--line)] bg-white p-4">
        <label className="text-sm font-semibold">
          Status
          <select className="ml-2 rounded-lg border border-[var(--line-cool)] px-2 py-1" value={meta.status} onChange={(e) => p.setStatus(lead.id, e.target.value as LeadStatus)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <ol className="mt-3 space-y-1 text-xs text-[var(--muted-ink)]">
          {meta.timeline.map((t, i) => (
            <li key={`${t.at}-${i}`}>{new Date(t.at).toLocaleString("en-IN")} · {t.status}</li>
          ))}
        </ol>
      </section>
      {draft && <pre className="mt-4 whitespace-pre-wrap rounded-[16px] border border-[var(--line)] bg-white p-4 text-xs">{draft}</pre>}
    </div>
  );
}
