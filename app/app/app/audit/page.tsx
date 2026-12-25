"use client";

import { useRouter } from "next/navigation";
import { Phase2Audit } from "@/components/Phase2Audit";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead, PipelineRail } from "@/components/dashboard/PageHead";
import { AnimatedNumber, CapacityBar } from "@/components/dashboard/motion";

export default function AuditPage() {
  const p = usePipeline();
  const router = useRouter();
  const auditedCount = p.leads.filter((l) => Boolean(p.audits[l.id])).length;
  const done: number[] = [];
  if (p.leads.length > 0) done.push(1);
  if (auditedCount > 0) done.push(2);
  if (p.selectedId) done.push(3);
  if (Object.values(p.meta).some((m) => m.demoBuilt || m.demoUrl)) done.push(4);
  if (Object.values(p.meta).some((m) => m.status === "Contacted" || m.status === "Replied" || m.status === "Won")) done.push(5);

  return (
    <div className="space-y-4">
      <PageHead
        eyebrow="Step 2 of 5"
        title="Audit"
        subtitle="Review website gaps and missed opportunity signals for businesses from the current scrape."
        action={
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-[var(--body)]">
            <AnimatedNumber value={auditedCount} className="text-[var(--ink)]" /> / {p.leads.length} audited
          </div>
        }
      />
      <PipelineRail current={2} done={done} />
      {p.leads.length > 0 ? (
        <section className="dash-card p-4">
          <CapacityBar
            label="Audit coverage"
            value={auditedCount}
            max={p.leads.length}
            tone={auditedCount >= p.leads.length ? "success" : "blue"}
          />
        </section>
      ) : null}
      <div className="dash-card p-4 sm:p-5">
        <Phase2Audit
          leads={p.leads}
          audits={p.audits}
          setAudits={p.setAudits}
          onNext={() => router.push("/app/rank")}
          onPrev={() => router.push("/app/scrape")}
          embedded
        />
      </div>
    </div>
  );
}
