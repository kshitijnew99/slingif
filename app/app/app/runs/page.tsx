"use client";

import { useRouter } from "next/navigation";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { EmptyState, PageHead } from "@/components/dashboard/PageHead";

export default function RunsPage() {
  const p = usePipeline();
  const router = useRouter();
  return (
    <div>
      <PageHead
        title="Runs"
        subtitle="Saved niche and city runs on this browser."
        action={
          <button
            type="button"
            className="rounded-full bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white"
            onClick={() => {
              p.startNewRun();
              router.push("/app/scrape");
            }}
          >
            Start new run
          </button>
        }
      />
      {p.runs.length === 0 ? (
        <EmptyState title="No saved runs" body="A run is stored when a scrape returns leads." href="/app/scrape" cta="Find leads" />
      ) : (
        <ul className="space-y-2">
          {p.runs.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-[var(--line)] bg-white px-4 py-3 text-sm">
              <div>
                <div className="font-semibold text-[var(--ink)]">{r.niche} · {r.city}</div>
                <div className="text-xs text-[var(--muted-ink)]">{new Date(r.date).toLocaleString("en-IN")} · {r.leadCount} leads</div>
              </div>
              <button type="button" className="rounded-full border border-[var(--line-cool)] px-3 py-1 text-xs font-semibold" onClick={() => { p.resumeRun(r.id); router.push("/app/audit"); }}>
                Resume
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
