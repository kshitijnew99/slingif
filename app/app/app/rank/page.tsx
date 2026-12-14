"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Phase3Rank } from "@/components/Phase3Rank";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
import { scoreLead } from "@/lib/scoring";

export default function RankPage() {
  const p = usePipeline();
  const router = useRouter();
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
      <PageHead title="Rank" subtitle="Score audited businesses and pick the prospect to build for." />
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
        onPrev={() => router.push("/app/audit")}
        embedded
        onOpen={(id) => router.push(`/app/leads/${id}`)}
      />
    </div>
  );
}
