"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ClipboardCheck,
  Hammer,
  Layers,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { usePipeline, type LeadStatus } from "@/components/dashboard/pipeline-context";
import { PageHead } from "@/components/dashboard/PageHead";
import { isDemoLead } from "@/lib/leads-store";
import { scoreLead } from "@/lib/scoring";
import { buildOutreach } from "@/lib/outreach";
import { formatLeadEstimate } from "@/lib/currency";
import { readPrefs } from "@/lib/session";

const STATUSES: LeadStatus[] = ["New", "Contacted", "Replied", "Won", "Lost"];

function formatDate(iso?: string) {
  if (!iso) return null;
  const ms = new Date(iso).getTime();
  if (!Number.isFinite(ms)) return null;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(ms));
}

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const p = usePipeline();
  const lead = p.leadsById[id];
  const audit = lead ? p.auditsById[lead.id] : undefined;
  const ranked = useMemo(() => (lead && audit ? scoreLead(lead, audit) : null), [lead, audit]);
  const meta = p.meta[id] ?? { status: "New" as const, demoUrl: "", demoBuilt: false, timeline: [] };
  const [url, setUrl] = useState(meta.demoUrl);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!lead) {
    return (
      <div className="dash-card p-8">
        <h1 className="font-display text-2xl text-[var(--ink)]">Lead not found</h1>
        <p className="mt-2 text-sm text-[var(--body)]">
          This lead is not in your saved workspace leads.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/app/leads" className="text-sm font-semibold text-[var(--blue)] hover:underline">
            Back to all leads
          </Link>
          <Link href="/app/runs" className="text-sm font-semibold text-[var(--muted-ink)] hover:text-[var(--ink)] hover:underline">
            Browse runs
          </Link>
        </div>
      </div>
    );
  }

  const prefs = readPrefs();
  const demo = isDemoLead(lead);
  const runIds =
    Array.isArray(lead.runIds) && lead.runIds.length > 0
      ? lead.runIds
      : [lead.lastRunId || lead.firstRunId].filter((v): v is string => Boolean(v));
  const firstSeen = formatDate(lead.firstSeenAt);
  const lastSeen = formatDate(lead.lastSeenAt);

  const draft = ranked
    ? buildOutreach(ranked, "whatsapp", prefs.language, {
        offerPrice: prefs.offerPrice,
        offerCurrency: prefs.offerCurrency,
        senderName: prefs.name,
      }).first.replace("[your-demo-link]", meta.demoUrl || "[your-demo-link]")
    : "";

  const currentLead = lead;

  async function handleArchive() {
    setBusy(true);
    try {
      await p.archiveLead(currentLead.id, !currentLead.archived);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await p.deleteLead(currentLead.id);
      router.push("/app/leads");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link
          href="/app/leads"
          className="inline-flex items-center gap-1 font-semibold text-[var(--blue)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all leads
        </Link>
        <span className="text-[var(--line-cool)]">·</span>
        <Link href="/app/runs" className="font-medium text-[var(--muted-ink)] hover:text-[var(--ink)] hover:underline">
          Runs
        </Link>
      </div>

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

      <PageHead
        title={lead.name}
        subtitle={`${lead.category} · ${lead.address}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                p.openLeadInWorkflow(lead.id);
                router.push("/app/audit");
              }}
              className="dash-btn dash-btn-secondary py-1.5 text-xs"
            >
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {audit ? "Resume in Audit" : "Audit"}
            </button>
            {lead.archived ? (
              <>
                <span className="text-xs text-[var(--muted-ink)]">Restore to build or draft outreach</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleArchive()}
                  className="dash-btn dash-btn-primary py-1.5 text-xs"
                >
                  <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                  Restore lead
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    p.openLeadInWorkflow(lead.id);
                    router.push("/app/build");
                  }}
                  className="dash-btn dash-btn-secondary py-1.5 text-xs"
                >
                  <Hammer className="h-3.5 w-3.5" aria-hidden="true" />
                  Open in Build
                </button>
                <button
                  type="button"
                  onClick={() => {
                    p.openLeadInWorkflow(lead.id);
                    router.push("/app/outreach");
                  }}
                  className="dash-btn dash-btn-primary py-1.5 text-xs"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Draft Outreach
                </button>
              </>
            )}
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {demo ? (
          <span className="rounded-full bg-[var(--warn-bg)] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.04em] text-[var(--warn-fg)]">
            Demo lead
          </span>
        ) : null}
        {lead.archived ? (
          <span className="rounded-full bg-[var(--cream)] px-2.5 py-0.5 text-xs font-semibold text-[var(--muted-ink)]">
            Archived
          </span>
        ) : null}
        {runIds.length > 1 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--pale)] px-2.5 py-0.5 text-xs font-semibold text-[var(--blue)]">
            <Layers className="h-3 w-3" aria-hidden="true" />
            Seen in {runIds.length} runs
          </span>
        ) : null}
        {runIds.map((rid) => {
          const run = p.runs.find((r) => r.id === rid);
          return (
            <Link
              key={rid}
              href={`/app/leads?run=${encodeURIComponent(rid)}`}
              className="dash-btn rounded-full border border-[var(--line)] bg-white px-2.5 py-0.5 text-xs font-medium text-[var(--body)] hover:border-[var(--line-cool)] hover:text-[var(--blue)]"
            >
              Run: {run ? `${run.niche} · ${run.city}` : rid}
            </Link>
          );
        })}
        {firstSeen ? (
          <span className="text-xs text-[var(--muted-ink)]">First seen {firstSeen}</span>
        ) : null}
        {lastSeen && lastSeen !== firstSeen ? (
          <span className="text-xs text-[var(--muted-ink)]">Last seen {lastSeen}</span>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="dash-card p-4 text-sm">
          <p>{lead.phone ?? "No phone"}</p>
          <p>{lead.whatsapp ? "WhatsApp available" : "No WhatsApp"}</p>
          <p>{lead.email ?? "No email"}</p>
          <p>{lead.website || "No website"}</p>
          <p className="mt-2 font-medium">
            {lead.rating ?? "—"}★ · {lead.reviewsCount ?? 0} reviews
          </p>
        </section>
        <section className="dash-card p-4 text-sm">
          {audit ? (
            <>
              <p>PageSpeed {audit.pageSpeedScore || "—"}</p>
              <p className="mt-2">{audit.biggestGap}</p>
              <p className="mt-2 font-semibold">
                {formatLeadEstimate(audit.estLostRevenuePerMonth, lead, prefs.offerCurrency)} / month estimate
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {audit.gaps.map((g) => (
                  <span key={g} className="rounded-full bg-[var(--cream)] px-2 py-0.5 text-xs">
                    {g}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="text-[var(--muted-ink)]">Not audited yet.</p>
          )}
        </section>
      </div>

      {ranked && (
        <section className="dash-card p-4">
          <h2 className="text-sm font-semibold text-[var(--ink)]">Score {ranked.score}</h2>
          {Object.entries(ranked.scoreBreakdown).map(([k, v]) => (
            <div key={k} className="mt-2">
              <div className="flex justify-between text-xs">
                <span>{k}</span>
                <span className="tabular-nums">{v}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-[var(--cream)]">
                <div
                  className="h-full rounded-full bg-[var(--blue)]"
                  style={{ width: `${Math.min(100, (v / 25) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="dash-card p-4">
        <label className="block text-sm font-semibold text-[var(--ink)]">
          Demo URL
          <input
            className="dash-input mt-1 w-full"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="dash-btn dash-btn-primary mt-2 py-1.5 text-xs"
          onClick={() => p.updateMeta(lead.id, { demoUrl: url, demoBuilt: Boolean(url) || meta.demoBuilt })}
        >
          Save demo URL
        </button>
        <p className="mt-2 text-xs text-[var(--muted-ink)]">
          {meta.demoUrl ? `Saved: ${meta.demoUrl}` : "No demo URL saved yet."}
        </p>
      </section>

      <section className="dash-card flex flex-wrap items-start justify-between gap-4 p-4">
        <div>
          <label className="text-sm font-semibold text-[var(--ink)]">
            Status
            <select
              className="dash-input ms-2 py-1 text-sm"
              value={meta.status}
              onChange={(e) => p.setStatus(lead.id, e.target.value as LeadStatus)}
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <ol className="mt-3 space-y-1 text-xs text-[var(--muted-ink)]">
            {meta.timeline.map((t, i) => (
              <li key={`${t.at}-${i}`}>
                {new Date(t.at).toLocaleString("en-IN")} · {t.status}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleArchive()}
            className="dash-btn dash-btn-secondary py-1.5 text-xs"
          >
            {lead.archived ? (
              <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {lead.archived ? "Restore lead" : "Archive lead"}
          </button>
          {confirmDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDelete()}
                className="dash-btn rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Confirm delete
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmDelete(false)}
                className="dash-btn dash-btn-secondary py-1.5 text-xs"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
              className="dash-btn rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--muted-ink)] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </button>
          )}
        </div>
      </section>

      {draft && (
        <pre className="dash-card whitespace-pre-wrap p-4 text-xs text-[var(--body)]">{draft}</pre>
      )}
    </div>
  );
}
