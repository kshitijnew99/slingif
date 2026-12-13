"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Phase2Audit } from "@/components/Phase2Audit";
import { Phase3Rank } from "@/components/Phase3Rank";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
import { scoreLead } from "@/lib/scoring";

export default function LeadsPage() {
  const p = usePipeline();
  const router = useRouter();
  const [tab, setTab] = useState<"audit" | "rank">(Object.keys(p.audits).length ? "rank" : "audit");
  const [noSite, setNoSite] = useState(false);
  const [minScore, setMinScore] = useState(0);
  const [whatsappOnly, setWhatsappOnly] = useState(false);

  const visible = useMemo(() => {
    return p.leads.filter((l) => {
      const audit = p.audits[l.id];
      if (!audit) return true;
      const score = scoreLead(l, audit).score;
      if (noSite && audit.hasWebsite) return false;
      if (score < minScore) return false;
      if (whatsappOnly && !l.whatsapp) return false;
      return true;
    });
  }, [p.leads, p.audits, noSite, minScore, whatsappOnly]);

  return (
    <div>
      <PageHead title="Leads" subtitle="Audit, then rank. The five steps stay Scrape, Audit, Rank, Build, Outreach." />
      <div className="mb-4 flex gap-2" role="tablist" aria-label="Audit and rank">
        <button type="button" role="tab" aria-selected={tab === "audit"} className={`rounded-full px-3 py-1 text-sm font-semibold ${tab === "audit" ? "bg-[var(--pale)] text-[var(--blue)]" : "bg-white"}`} onClick={() => setTab("audit")}>Audit</button>
        <button type="button" role="tab" aria-selected={tab === "rank"} className={`rounded-full px-3 py-1 text-sm font-semibold ${tab === "rank" ? "bg-[var(--pale)] text-[var(--blue)]" : "bg-white"}`} onClick={() => setTab("rank")}>Rank</button>
      </div>
      {tab === "audit" ? (
        <Phase2Audit leads={p.leads} audits={p.audits} setAudits={p.setAudits} onNext={() => setTab("rank")} onPrev={() => router.push("/app/scrape")} embedded />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-[16px] border border-[var(--line)] bg-white p-3 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={noSite} onChange={(e) => setNoSite(e.target.checked)} /> No website</label>
            <label className="flex items-center gap-2">Min score <input className="w-16 rounded-lg border border-[var(--line-cool)] px-2 py-1" type="number" value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} /></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={whatsappOnly} onChange={(e) => setWhatsappOnly(e.target.checked)} /> Reachable on WhatsApp</label>
          </div>
          <Phase3Rank
            leads={visible}
            audits={p.audits}
            selectedId={p.selectedId}
            setSelectedId={p.setSelectedId}
            onNext={() => router.push("/app/build")}
            onPrev={() => setTab("audit")}
            embedded
            onOpen={(id) => router.push(`/app/leads/${id}`)}
          />
        </>
      )}
    </div>
  );
}
