"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CalendarClock, Users } from "lucide-react";
import { Phase5Outreach } from "@/components/Phase5Outreach";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { PageHead, PipelineRail } from "@/components/dashboard/PageHead";
import { AnimatedNumber } from "@/components/dashboard/motion";
import { scoreLead } from "@/lib/scoring";

export default function OutreachPage() {
  const p = usePipeline();
  const router = useRouter();
  const selected = useMemo(() => {
    if (!p.selectedId) return null;
    const lead = p.leads.find((l) => l.id === p.selectedId);
    const audit = p.audits[p.selectedId];
    if (!lead || !audit) return null;
    return scoreLead(lead, audit);
  }, [p.selectedId, p.leads, p.audits]);

  const queue = p.leads.filter((l) => p.audits[l.id]).slice(0, 8);
  const done: number[] = [];
  if (p.leads.length > 0) done.push(1);
  if (Object.keys(p.audits).length > 0) done.push(2);
  if (p.selectedId) done.push(3);
  if (Object.values(p.meta).some((m) => m.demoBuilt || m.demoUrl)) done.push(4);
  if (Object.values(p.meta).some((m) => m.status === "Contacted" || m.status === "Replied" || m.status === "Won")) done.push(5);

  return (
    <div className="space-y-4">
      <PageHead
        eyebrow="Step 5 of 5"
        title="Outreach"
        subtitle="Drafts stay editable. Send opens WhatsApp, email, or Instagram — nothing is sent automatically."
      />
      <PipelineRail current={5} done={done} />
      <div className="dash-card p-4 sm:p-5">
        <Phase5Outreach
          selected={selected}
          demoUrl={selected ? p.meta[selected.id]?.demoUrl || undefined : undefined}
          onBuildDemo={() => router.push("/app/build")}
          onPrev={() => router.push("/app/build")}
          embedded
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="dash-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-base text-[var(--ink)]">
              <Users className="h-4 w-4 text-[var(--blue)]" aria-hidden="true" />
              Outreach queue
            </h2>
            <span className="rounded-full bg-[var(--cream)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--body)]">
              <AnimatedNumber value={queue.length} /> leads
            </span>
          </div>
          {queue.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--muted-ink)]">
              No audited leads in the queue yet. Run Audit first to prioritize prospects.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--line)]">
              {queue.map((l) => {
                const status = p.meta[l.id]?.status ?? "New";
                const statusTone =
                  status === "Won" || status === "Replied"
                    ? "bg-[var(--success-bg)] text-[var(--success-fg)]"
                    : status === "Contacted"
                      ? "bg-[var(--pale)] text-[var(--blue)]"
                      : "bg-[var(--cream)] text-[var(--muted-ink)]";
                return (
                  <li key={l.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <Link
                      href={`/app/leads/${l.id}`}
                      className="min-w-0 flex-1 truncate font-medium text-[var(--ink)] hover:text-[var(--blue)]"
                    >
                      {l.name}
                    </Link>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusTone}`}>
                        {status}
                      </span>
                      <Link
                        href={`/app/leads/${l.id}`}
                        aria-label={`Open ${l.name}`}
                        className="dash-btn rounded-lg p-1 text-[var(--muted-ink)] hover:bg-[var(--cream)] hover:text-[var(--ink)]"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="dash-card p-5">
          <h2 className="flex items-center gap-2 font-display text-base text-[var(--ink)]">
            <CalendarClock className="h-4 w-4 text-[var(--blue)]" aria-hidden="true" />
            Follow-ups due
          </h2>
          <p className="mt-2 text-sm leading-[1.55] text-[var(--muted-ink)]">
            Leads marked Contacted appear on Home after three days so you can follow up manually.
          </p>
          <Link href="/app" className="dash-btn mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--blue)] hover:underline">
            View due list on Home
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
