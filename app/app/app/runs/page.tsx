"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  ListOrdered,
  MapPin,
  Plus,
  Users,
  X,
} from "lucide-react";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { EmptyState, PageHead } from "@/components/dashboard/PageHead";
import { AnimatedNumber, TextStateSwap } from "@/components/dashboard/motion";
import { scoreLead } from "@/lib/scoring";

export default function RunsPage() {
  const p = usePipeline();
  const router = useRouter();
  const [resumingId, setResumingId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Workspace history"
        title="Runs"
        subtitle="Every saved scrape run linked to your workspace. Drill into any run or resume it in Audit or Rank."
        action={
          <button
            type="button"
            className="dash-btn dash-btn-primary"
            onClick={() => {
              p.startNewRun();
              router.push("/app/scrape");
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Start new run
          </button>
        }
      />

      {p.saveError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#fcd34d] bg-[var(--warn-bg)] px-4 py-3 text-sm text-[var(--warn-fg)]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{p.saveError}</span>
          </span>
          <button
            type="button"
            onClick={p.clearSaveError}
            className="dash-btn rounded-lg p-1 hover:bg-white/60"
            aria-label="Dismiss save error"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {p.runs.length === 0 ? (
        <EmptyState
          title="No saved runs yet"
          body="A run is saved automatically whenever a scrape returns leads."
          href="/app/scrape"
          cta="Find leads"
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-ink)]">
            <span>
              <AnimatedNumber value={p.allLeads.length} className="font-semibold text-[var(--ink)]" /> active saved lead
              {p.allLeads.length === 1 ? "" : "s"} across{" "}
              <AnimatedNumber value={p.runs.length} className="font-semibold text-[var(--ink)]" /> run
              {p.runs.length === 1 ? "" : "s"}
            </span>
            <Link href="/app/leads" className="font-semibold text-[var(--blue)] hover:underline">
              View all leads
            </Link>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {p.runs.map((r) => {
              const isActive = r.id === p.activeRunId;
              const isResuming = resumingId === r.id;
              const dateMs = new Date(r.createdAt).getTime();
              const formattedDate = Number.isFinite(dateMs)
                ? new Intl.DateTimeFormat(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(dateMs))
                : r.createdAt;

              const runLeadIds = r.leadIds ?? [];
              let auditedCount = 0;
              let topScore = 0;
              for (const lid of runLeadIds) {
                const lead = p.leadsById[lid];
                const audit = p.auditsById[lid];
                if (lead && audit) {
                  auditedCount += 1;
                  const s = scoreLead(lead, audit).score;
                  if (s > topScore) topScore = s;
                }
              }
              const displayLeadCount = runLeadIds.length > 0 ? runLeadIds.length : r.leadCount;
              const location = r.country ? `${r.city}, ${r.country}` : r.city;

              return (
                <li
                  key={r.id}
                  className="dash-card dash-card-interactive flex flex-col justify-between gap-4 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-display text-base text-[var(--ink)]">{r.niche}</h2>
                        {isActive ? (
                          <span className="rounded-full bg-[var(--success-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--success-fg)]">
                            Active
                          </span>
                        ) : null}
                        {r.planAtTime ? (
                          <span className="rounded-full bg-[var(--cream)] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[var(--body)]">
                            {r.planAtTime}
                          </span>
                        ) : null}
                        {r.mode === "demo" ? (
                          <span className="rounded-full bg-[var(--warn-bg)] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-[var(--warn-fg)]">
                            Demo
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--muted-ink)]">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{location}</span>
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums text-[var(--muted-ink)]">
                        <span>
                          <strong className="font-semibold text-[var(--ink)]">{auditedCount}</strong> audited
                        </span>
                        <span>
                          Top score:{" "}
                          <strong className="font-semibold text-[var(--ink)]">
                            {auditedCount > 0 ? topScore : "—"}
                          </strong>
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--pale)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--blue)]">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {displayLeadCount}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
                    <span className="flex items-center gap-1.5 text-xs tabular-nums text-[var(--muted-ink)]">
                      <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {formattedDate}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/app/leads?run=${encodeURIComponent(r.id)}`}
                        className="dash-btn dash-btn-secondary py-1.5 text-xs"
                      >
                        View leads
                      </Link>
                      <button
                        type="button"
                        disabled={isResuming}
                        className="dash-btn dash-btn-secondary py-1.5 text-xs"
                        onClick={() => {
                          setResumingId(r.id);
                          p.resumeRun(r.id);
                          router.push("/app/rank");
                        }}
                      >
                        <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
                        Rank
                      </button>
                      <button
                        type="button"
                        disabled={isResuming}
                        className="dash-btn dash-btn-secondary py-1.5 text-xs"
                        onClick={() => {
                          setResumingId(r.id);
                          p.resumeRun(r.id);
                          router.push("/app/audit");
                        }}
                      >
                        <TextStateSwap text={isResuming ? "Opening…" : "Resume in Audit"} />
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
