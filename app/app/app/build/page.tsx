"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { Phase4Build } from "@/components/Phase4Build";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead, PipelineRail } from "@/components/dashboard/PageHead";
import { SuccessCheck } from "@/components/dashboard/motion";
import { scoreLead } from "@/lib/scoring";

export default function BuildPage() {
  const p = usePipeline();
  const router = useRouter();

  const selected = useMemo(() => {
    if (!p.selectedId) return null;
    const lead = p.leads.find((l) => l.id === p.selectedId);
    const audit = p.audits[p.selectedId];
    if (!lead || !audit) return null;
    return scoreLead(lead, audit);
  }, [p.selectedId, p.leads, p.audits]);

  const built = selected ? Boolean(p.meta[selected.id]?.demoBuilt || p.meta[selected.id]?.demoUrl) : false;
  const done: number[] = [];
  if (p.leads.length > 0) done.push(1);
  if (Object.keys(p.audits).length > 0) done.push(2);
  if (p.selectedId) done.push(3);
  if (Object.values(p.meta).some((m) => m.demoBuilt || m.demoUrl)) done.push(4);
  if (Object.values(p.meta).some((m) => m.status === "Contacted" || m.status === "Replied" || m.status === "Won")) done.push(5);

  return (
    <div className="space-y-4">
      <PageHead
        eyebrow="Step 4 of 5"
        title="Build"
        subtitle="Pick a design style and layout archetype, craft a tailored prompt, and preview the demo live."
        action={
          selected ? (
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)]">
              <span className="max-w-[180px] truncate">{selected.name}</span>
              <span className="inline-flex items-center gap-0.5 tabular-nums text-[var(--muted-ink)]">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                {selected.rating}
              </span>
              <span className="rounded-full bg-[var(--pale)] px-2 py-0.5 font-mono tabular-nums text-[var(--blue)]">
                {selected.score}
              </span>
              {built ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--success-bg)] px-2 py-0.5 text-[var(--success-fg)]">
                  <SuccessCheck show className="h-3.5 w-3.5 text-[var(--success-fg)]" strokeWidth={2.6} />
                  Built
                </span>
              ) : null}
            </div>
          ) : undefined
        }
      />
      <PipelineRail current={4} done={done} />
      <div className="dash-card p-4 sm:p-5">
        <Phase4Build
          selected={selected}
          selectedStyleId={selected ? p.selectedStyles[selected.id] : undefined}
          onSelectStyle={(styleId) => {
            if (selected) p.setLeadStyle(selected.id, styleId);
          }}
          selectedArchetypeId={selected ? p.selectedArchetypes[selected.id] : undefined}
          onSelectArchetype={(archetypeId) => {
            if (selected) p.setLeadArchetype(selected.id, archetypeId);
          }}
          initialDemoUrl={selected ? p.meta[selected.id]?.demoUrl || undefined : undefined}
          onDemoPublished={(url) => {
            if (selected) p.updateMeta(selected.id, { demoUrl: url, demoBuilt: true });
          }}
          onDemoUnpublished={() => {
            if (selected) p.updateMeta(selected.id, { demoUrl: "" });
          }}
          onPrev={() => router.push("/app/rank")}
          onNext={() => router.push("/app/outreach")}
          onCopied={() => {
            if (selected) p.markBuilt(selected.id);
          }}
          embedded
        />
      </div>
    </div>
  );
}
