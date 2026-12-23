"use client";

import { useRouter } from "next/navigation";
import { Phase1Scrape } from "@/components/Phase1Scrape";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead, PipelineRail } from "@/components/dashboard/PageHead";
import { AnimatedNumber } from "@/components/dashboard/motion";

export default function ScrapePage() {
  const p = usePipeline();
  const router = useRouter();
  const done: number[] = [];
  if (p.leads.length > 0) done.push(1);
  if (Object.keys(p.audits).length > 0) done.push(2);
  if (p.selectedId) done.push(3);
  if (Object.values(p.meta).some((m) => m.demoBuilt || m.demoUrl)) done.push(4);
  if (Object.values(p.meta).some((m) => m.status === "Contacted" || m.status === "Replied" || m.status === "Won")) done.push(5);

  return (
    <div className="space-y-4">
      <PageHead
        eyebrow="Step 1 of 5"
        title="Scrape"
        subtitle="Find local businesses for a niche and city so you can audit their websites."
        action={
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--body)]">
            <span className="h-2 w-2 rounded-full bg-[var(--blue)]" aria-hidden="true" />
            <AnimatedNumber value={p.leads.length} className="text-[var(--ink)]" /> leads loaded
          </div>
        }
      />
      <PipelineRail current={1} done={done} />
      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-ink)]">
        <span className="rounded-full border border-dashed border-[var(--line-cool)] bg-white px-3 py-1 font-medium">
          Manual add · Coming soon
        </span>
        <span className="rounded-full border border-dashed border-[var(--line-cool)] bg-white px-3 py-1 font-medium">
          CSV import · Coming soon
        </span>
      </div>
      <div className="dash-card p-4 sm:p-5">
        <Phase1Scrape
          key={`${p.niche}-${p.city}-${p.count}`}
          leads={p.leads}
          setLeads={(leads, niche, city, count) => p.setLeads(leads, niche, city, count)}
          onNext={() => router.push("/app/audit")}
          embedded
          defaults={{ niche: p.niche || "Dentist", city: p.city || "Bandra, Mumbai", count: p.count || 12 }}
        />
      </div>
    </div>
  );
}
