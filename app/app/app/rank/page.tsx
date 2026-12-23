"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Filter, RotateCcw } from "lucide-react";
import { Phase3Rank } from "@/components/Phase3Rank";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { EmptyState, PageHead, PipelineRail } from "@/components/dashboard/PageHead";
import { AnimatedNumber } from "@/components/dashboard/motion";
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

  const hasFilters = noSite || minScore > 0 || whatsappOnly;
  const clearFilters = () => {
    setNoSite(false);
    setMinScore(0);
    setWhatsappOnly(false);
  };

  const done: number[] = [];
  if (p.leads.length > 0) done.push(1);
  if (Object.keys(p.audits).length > 0) done.push(2);
  if (p.selectedId) done.push(3);
  if (Object.values(p.meta).some((m) => m.demoBuilt || m.demoUrl)) done.push(4);
  if (Object.values(p.meta).some((m) => m.status === "Contacted" || m.status === "Replied" || m.status === "Won")) done.push(5);

  return (
    <div className="space-y-4">
      <PageHead
        eyebrow="Step 3 of 5"
        title="Rank"
        subtitle="Score audited businesses and pick the prospect to build a tailored demo for."
        action={
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-[var(--body)]">
            Showing <AnimatedNumber value={visible.length} className="text-[var(--ink)]" /> of {p.leads.length}
          </div>
        }
      />
      <PipelineRail current={3} done={done} />

      <div className="dash-card flex flex-wrap items-center gap-3 p-3.5 text-sm">
        <span className="inline-flex items-center gap-1.5 pe-1 text-xs font-semibold uppercase tracking-[0.05em] text-[var(--muted-ink)]">
          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
          Filters
        </span>
        <label className={`dash-btn flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${noSite ? "border-[var(--line-cool)] bg-[var(--pale)] text-[var(--blue)]" : "border-[var(--line)] bg-white text-[var(--body)] hover:bg-[var(--cream)]"}`}>
          <input type="checkbox" className="h-3.5 w-3.5 accent-[var(--blue)]" checked={noSite} onChange={(e) => setNoSite(e.target.checked)} />
          No website
        </label>
        <label className={`dash-btn flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${whatsappOnly ? "border-[var(--line-cool)] bg-[var(--pale)] text-[var(--blue)]" : "border-[var(--line)] bg-white text-[var(--body)] hover:bg-[var(--cream)]"}`}>
          <input type="checkbox" className="h-3.5 w-3.5 accent-[var(--blue)]" checked={whatsappOnly} onChange={(e) => setWhatsappOnly(e.target.checked)} />
          Reachable on WhatsApp
        </label>
        <label htmlFor="rank-min-score" className="flex items-center gap-2 text-xs font-semibold text-[var(--body)]">
          Min score
          <input
            id="rank-min-score"
            className="dash-input w-20 py-1 text-center tabular-nums"
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            value={minScore}
            onChange={(e) => setMinScore(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
          />
        </label>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="dash-btn ms-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--blue)] hover:bg-[var(--pale)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
        ) : null}
      </div>

      {p.leads.length > 0 && visible.length === 0 ? (
        <EmptyState
          title="No leads match these filters"
          body="Try lowering the minimum score or clearing the active filters to see all audited leads."
          cta="Clear filters"
          onAction={clearFilters}
        />
      ) : (
        <div className="dash-card p-4 sm:p-5">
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
      )}
    </div>
  );
}
