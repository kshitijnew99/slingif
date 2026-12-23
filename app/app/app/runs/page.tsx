"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Calendar, MapPin, Plus, Users } from "lucide-react";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { EmptyState, PageHead } from "@/components/dashboard/PageHead";
import { AnimatedNumber, TextStateSwap } from "@/components/dashboard/motion";

export default function RunsPage() {
  const p = usePipeline();
  const router = useRouter();
  const [resumingId, setResumingId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Workspace history"
        title="Runs"
        subtitle="Saved niche and city runs linked to your workspace."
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

      {p.runs.length === 0 ? (
        <EmptyState
          title="No saved runs yet"
          body="A run is saved automatically whenever a scrape returns leads."
          href="/app/scrape"
          cta="Find leads"
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-[var(--muted-ink)]">
            <span>
              <AnimatedNumber value={p.runs.length} className="font-semibold text-[var(--ink)]" /> saved run{p.runs.length === 1 ? "" : "s"}
            </span>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {p.runs.map((r) => {
              const isCurrent = r.niche === p.niche && r.city === p.city;
              const isResuming = resumingId === r.id;
              const formattedDate = new Intl.DateTimeFormat(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(r.date));

              return (
                <li
                  key={r.id}
                  className="dash-card dash-card-interactive flex flex-col justify-between gap-4 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate font-display text-base text-[var(--ink)]">{r.niche}</h2>
                        {isCurrent ? (
                          <span className="rounded-full bg-[var(--success-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--success-fg)]">
                            Active
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--muted-ink)]">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{r.city}</span>
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--pale)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--blue)]">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {r.leadCount}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
                    <span className="flex items-center gap-1.5 text-xs tabular-nums text-[var(--muted-ink)]">
                      <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {formattedDate}
                    </span>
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
                      <TextStateSwap text={isResuming ? "Opening…" : "Resume run"} />
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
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
