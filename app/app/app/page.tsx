"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  PauseCircle,
  Search,
  Send,
  TrendingUp,
  X,
} from "lucide-react";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { EmptyState, PageHead } from "@/components/dashboard/PageHead";
import { AnimatedNumber, CapacityBar, ProgressRing } from "@/components/dashboard/motion";
import { scoreLead } from "@/lib/scoring";
import { formatMoney } from "@/lib/currency";
import { readPrefs } from "@/lib/session";

export default function HomeHubPage() {
  const p = usePipeline();
  const prefs = readPrefs();

  const totalLeads = p.allLeads.length;
  const noWebsiteCount = useMemo(
    () => p.allLeads.filter((l) => !l.website?.trim()).length,
    [p.allLeads],
  );

  const rankedAll = useMemo(
    () =>
      p.allLeads
        .filter((l) => Boolean(p.auditsById[l.id]))
        .map((l) => scoreLead(l, p.auditsById[l.id]))
        .sort((a, b) => b.score - a.score),
    [p.allLeads, p.auditsById],
  );

  const auditedCount = rankedAll.length;
  const topScore = rankedAll[0]?.score ?? 0;

  const metas = Object.values(p.meta);
  const contacted = metas.filter((m) => m.status === "Contacted" || m.status === "Replied" || m.status === "Won").length;
  const replied = metas.filter((m) => m.status === "Replied" || m.status === "Won").length;
  const won = metas.filter((m) => m.status === "Won").length;
  const demos = metas.filter((m) => m.demoBuilt || m.demoUrl).length;
  const due = Object.entries(p.meta).filter(([, m]) => {
    if (m.status !== "Contacted" || !m.contactedAt) return false;
    return new Date().getTime() - new Date(m.contactedAt).getTime() >= 3 * 24 * 60 * 60 * 1000;
  });

  const activeRun = useMemo(
    () => (p.activeRunId ? p.runs.find((r) => r.id === p.activeRunId) ?? null : null),
    [p.activeRunId, p.runs],
  );
  const activeRunLabel = activeRun
    ? `${activeRun.niche} · ${activeRun.city}`
    : `${p.niche || "All niches"} · ${p.city || "Local"}`;

  const stageScore =
    (totalLeads > 0 ? 1 : 0) +
    (auditedCount > 0 ? 1 : 0) +
    (p.selectedId ? 1 : 0) +
    (demos > 0 ? 1 : 0) +
    (contacted > 0 ? 1 : 0);
  const pipelinePct = Math.round((stageScore / 5) * 100);

  const next =
    totalLeads === 0
      ? "Run your first scrape to populate your workspace."
      : auditedCount === 0
        ? "Audit the businesses you found to surface website gaps."
        : !p.selectedId
          ? `${auditedCount} saved leads audited — pick a top prospect to build for.`
          : due.length
            ? `${due.length} follow-up${due.length === 1 ? "" : "s"} due today.`
            : "Draft outreach for your selected prospect.";

  const kpis: Array<{ label: string; value: string | number; hint: string }> = [
    {
      label: "Leads found",
      value: totalLeads,
      hint: `${p.runs.length} saved run${p.runs.length === 1 ? "" : "s"}`,
    },
    {
      label: "No website",
      value: noWebsiteCount,
      hint: totalLeads > 0 ? `${Math.round((noWebsiteCount / totalLeads) * 100)}% of saved leads` : "Run a scrape first",
    },
    {
      label: "Audited",
      value: auditedCount,
      hint: totalLeads > 0 ? `${Math.round((auditedCount / totalLeads) * 100)}% of saved leads` : "Run a scrape first",
    },
    {
      label: "Top score",
      value: auditedCount > 0 ? topScore : "—",
      hint: auditedCount > 0 ? (rankedAll[0]?.name ?? "Highest scored") : "Audit leads to score",
    },
    { label: "Contacted", value: contacted, hint: `${replied} replied` },
    {
      label: "Won",
      value: prefs.offerPrice > 0 ? formatMoney(won * prefs.offerPrice, prefs.offerCurrency) : won,
      hint: prefs.offerPrice > 0 ? `${won} deal${won === 1 ? "" : "s"} closed` : "Set offer price in Settings",
    },
  ];

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Workspace overview"
        title="Home"
        subtitle={next}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/app/leads" className="dash-btn dash-btn-secondary">
              All leads
            </Link>
            <Link href="/app/scrape" className="dash-btn dash-btn-primary">
              <Search className="h-4 w-4" aria-hidden="true" />
              New scrape
            </Link>
          </div>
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

      {/* Top KPI bento row with combined totals across all saved leads */}
      <section aria-label="Pipeline metrics" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((item) => (
          <div key={item.label} className="dash-card dash-card-interactive p-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted-ink)]">
              {item.label}
            </div>
            <div className="mt-1.5 font-display text-[26px] leading-none text-[var(--ink)]">
              <AnimatedNumber value={item.value} />
            </div>
            <p className="mt-2 truncate text-xs text-[var(--muted-ink)]" title={item.hint}>
              {item.hint}
            </p>
          </div>
        ))}
      </section>

      {/* Pipeline progress ring + combined funnel */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="dash-card flex items-center gap-5 p-5 lg:col-span-1">
          <ProgressRing
            value={pipelinePct}
            size={96}
            stroke={9}
            label={`${stageScore}/5`}
            sublabel="steps"
            tone={stageScore === 5 ? "success" : "blue"}
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base text-[var(--ink)]">Pipeline progress</h2>
            <p className="mt-1 text-xs leading-[1.5] text-[var(--muted-ink)]">
              {stageScore === 5
                ? "All five stages are active across your workspace. Keep follow-ups moving."
                : `${5 - stageScore} stage${5 - stageScore === 1 ? "" : "s"} left to reach outreach.`}
            </p>
            <Link
              href={
                totalLeads === 0
                  ? "/app/scrape"
                  : auditedCount === 0
                    ? "/app/audit"
                    : !p.selectedId
                      ? "/app/rank"
                      : demos === 0
                        ? "/app/build"
                        : "/app/outreach"
              }
              className="dash-btn mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--blue)] hover:underline"
            >
              Continue pipeline
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="dash-card p-5 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <TrendingUp className="h-4 w-4 text-[var(--blue)]" aria-hidden="true" />
              Workspace funnel
            </h2>
            <span className="text-xs tabular-nums text-[var(--muted-ink)]">
              {totalLeads} saved leads · {replied} replied · {won} won
            </span>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <CapacityBar label="Audited of found" value={auditedCount} max={Math.max(totalLeads, 1)} />
            <CapacityBar label="Demos of audited" value={demos} max={Math.max(auditedCount, 1)} tone="blue" />
            <CapacityBar label="Contacted of audited" value={contacted} max={Math.max(auditedCount, 1)} tone="warn" />
            <CapacityBar label="Replied of contacted" value={replied} max={Math.max(contacted, 1)} tone="success" />
          </div>
        </section>
      </div>

      {/* Top saved prospects + Active run context + Sequence */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="dash-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">Top prospects</h2>
              <p className="mt-0.5 text-xs text-[var(--muted-ink)]">
                Active run:{" "}
                <Link href="/app/runs" className="font-semibold text-[var(--ink)] hover:text-[var(--blue)] hover:underline">
                  {activeRunLabel}
                </Link>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/app/leads" className="dash-btn inline-flex items-center gap-1 text-xs font-semibold text-[var(--blue)] hover:underline">
                All leads
              </Link>
              <Link href="/app/rank" className="dash-btn inline-flex items-center gap-1 text-xs font-semibold text-[var(--blue)] hover:underline">
                Open ranked
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
          {rankedAll.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--muted-ink)]">No ranked prospects yet. Audit a scrape to score your leads.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {rankedAll.slice(0, 3).map((l) => (
                <li key={l.id} className="rounded-[12px] border border-[var(--line)] bg-[var(--canvas)]/60 p-3">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <Link href={`/app/leads/${l.id}`} className="min-w-0 truncate font-semibold text-[var(--ink)] hover:text-[var(--blue)]">
                      {l.name}
                    </Link>
                    <span className="shrink-0 rounded-full bg-[var(--pale)] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--blue)]">
                      {l.score}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="dash-capacity-fill"
                      style={{ transform: `scaleX(${Math.min(1, l.score / 100)})`, backgroundColor: l.score >= 70 ? "var(--success-fg)" : "var(--blue)" }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="dash-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                <Send className="h-4 w-4 text-[var(--blue)]" aria-hidden="true" />
                Outreach sequence
              </h2>
              <span className="rounded-full bg-[var(--cream)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--body)]">
                Limit {prefs.dailyLimit}/day
              </span>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <div className="rounded-[12px] border border-[var(--line)] bg-[var(--canvas)]/60 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted-ink)]">Day 0</div>
                <div className="mt-1 text-sm font-semibold text-[var(--ink)]">First message</div>
                <p className="mt-0.5 text-xs text-[var(--muted-ink)]">Lead pain + live demo link</p>
              </div>
              <div className="rounded-[12px] border border-[var(--line)] bg-[var(--canvas)]/60 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--muted-ink)]">Day 3</div>
                <div className="mt-1 text-sm font-semibold text-[var(--ink)]">Follow-up</div>
                <p className="mt-0.5 text-xs text-[var(--muted-ink)]">Short recap + call CTA</p>
              </div>
            </div>
          </div>
          <Link href="/app/outreach" className="dash-btn mt-4 inline-flex items-center gap-1 self-start text-xs font-semibold text-[var(--blue)] hover:underline">
            Open outreach
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>

      {/* Follow-ups due */}
      <section className="dash-card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
            <CalendarClock className="h-4 w-4 text-[var(--blue)]" aria-hidden="true" />
            Follow-ups due
          </h2>
          {due.length > 0 ? (
            <span className="rounded-full bg-[var(--warn-bg)] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--warn-fg)]">
              {due.length} due
            </span>
          ) : null}
        </div>
        {due.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--muted-ink)]">
            No follow-ups are due today. Leads marked Contacted show up here after three days.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {due.map(([id]) => {
              const name = p.leadsById[id]?.name ?? id;
              return (
                <li key={id}>
                  <Link
                    href={`/app/leads/${id}`}
                    className="dash-btn flex items-center justify-between rounded-[12px] border border-[var(--line)] bg-[var(--warn-bg)]/40 px-3 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--line-cool)]"
                  >
                    <span className="truncate">{name}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--warn-fg)]" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Activity feed */}
      <section>
        <h2 className="mb-2.5 text-sm font-semibold text-[var(--ink)]">Recent activity</h2>
        {p.activity.length === 0 ? (
          <EmptyState
            title="No activity yet"
            body="Scrape a niche and city. Events from your workspace will appear here."
            href="/app/scrape"
            cta="Find leads"
          />
        ) : (
          <ul className="dash-card divide-y divide-[var(--line)] overflow-hidden">
            {p.activity.slice(0, 8).map((a) => {
              const isDone = a.tone === "done";
              const isPaused = a.tone === "paused";
              return (
                <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="min-w-0 truncate text-[var(--body)]">{a.label}</span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                      isDone
                        ? "bg-[var(--success-bg)] text-[var(--success-fg)]"
                        : isPaused
                          ? "bg-[var(--warn-bg)] text-[var(--warn-fg)]"
                          : "bg-[var(--pale)] text-[var(--blue)]"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : isPaused ? (
                      <PauseCircle className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3" aria-hidden="true" />
                    )}
                    {a.tone}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
