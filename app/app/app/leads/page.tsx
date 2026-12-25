"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  Eye,
  Globe,
  Hammer,
  Layers,
  MapPin,
  MessageCircle,
  Search,
  Send,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { usePipeline } from "@/components/dashboard/pipeline-context";
import { EmptyState, PageHead } from "@/components/dashboard/PageHead";
import { AnimatedNumber } from "@/components/dashboard/motion";
import { isDemoLead } from "@/lib/leads-store";
import { scoreLead } from "@/lib/scoring";
import type { Lead } from "@/lib/types";

type SortKey = "newest" | "score" | "rating" | "reviews";
type DateFilter = "all" | "7d" | "30d";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function leadTimestamp(lead: Lead): number {
  const iso = lead.lastSeenAt || lead.firstSeenAt;
  if (!iso) return 0;
  const ms = new Date(iso).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function AllLeadsInner({ initialRun }: { initialRun: string }) {
  const p = usePipeline();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState("");
  const [runFilter, setRunFilter] = useState<string>(initialRun);
  const [nicheFilter, setNicheFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [noWebsiteOnly, setNoWebsiteOnly] = useState(false);
  const [hasWhatsAppOnly, setHasWhatsAppOnly] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [nowMs] = useState(() => Date.now());

  const allValues = useMemo(() => Object.values(p.leadsById), [p.leadsById]);
  const hasLive = useMemo(() => allValues.some((l) => !isDemoLead(l)), [allValues]);
  const visibleAll = useMemo(
    () => (hasLive ? allValues.filter((l) => !isDemoLead(l)) : allValues),
    [allValues, hasLive],
  );
  const pool = useMemo(
    () => (showArchived ? visibleAll : visibleAll.filter((l) => !l.archived)),
    [visibleAll, showArchived],
  );

  const totalStoredCount = visibleAll.length;
  const archivedCount = useMemo(
    () => visibleAll.filter((l) => Boolean(l.archived)).length,
    [visibleAll],
  );

  const niches = useMemo(() => {
    const set = new Set<string>();
    for (const l of pool) {
      if (l.category?.trim()) set.add(l.category.trim());
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [pool]);

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const l of pool) {
      if (l.city?.trim()) set.add(l.city.trim());
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [pool]);

  const activeRunObj = useMemo(
    () => (runFilter === "all" ? null : p.runs.find((r) => r.id === runFilter) ?? null),
    [runFilter, p.runs],
  );

  const scoredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const runLeadIds = activeRunObj ? new Set(activeRunObj.leadIds) : null;

    const filtered = pool.filter((lead) => {
      if (runFilter !== "all") {
        const inRunIds = Array.isArray(lead.runIds) && lead.runIds.includes(runFilter);
        const inRunManifest = runLeadIds ? runLeadIds.has(lead.id) : false;
        if (!inRunIds && !inRunManifest && lead.firstRunId !== runFilter && lead.lastRunId !== runFilter) {
          return false;
        }
      }
      if (nicheFilter !== "all" && lead.category?.trim() !== nicheFilter) return false;
      if (cityFilter !== "all" && lead.city?.trim() !== cityFilter) return false;
      if (noWebsiteOnly && Boolean(lead.website?.trim())) return false;
      if (hasWhatsAppOnly && !Boolean(lead.whatsapp?.trim())) return false;
      if (dateFilter !== "all") {
        const ts = leadTimestamp(lead);
        const windowMs = dateFilter === "7d" ? SEVEN_DAYS_MS : THIRTY_DAYS_MS;
        if (ts === 0 || nowMs - ts > windowMs) return false;
      }
      if (q) {
        const hay = `${lead.name} ${lead.category} ${lead.address} ${lead.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const enriched = filtered.map((lead) => {
      const audit = p.auditsById[lead.id];
      const score = audit ? scoreLead(lead, audit).score : null;
      return { lead, audit, score };
    });

    enriched.sort((a, b) => {
      if (sortBy === "score") {
        return (b.score ?? -1) - (a.score ?? -1) || (b.lead.reviewsCount ?? 0) - (a.lead.reviewsCount ?? 0);
      }
      if (sortBy === "rating") {
        return (b.lead.rating ?? 0) - (a.lead.rating ?? 0) || (b.lead.reviewsCount ?? 0) - (a.lead.reviewsCount ?? 0);
      }
      if (sortBy === "reviews") {
        return (b.lead.reviewsCount ?? 0) - (a.lead.reviewsCount ?? 0) || (b.lead.rating ?? 0) - (a.lead.rating ?? 0);
      }
      return leadTimestamp(b.lead) - leadTimestamp(a.lead) || a.lead.name.localeCompare(b.lead.name);
    });

    return enriched;
  }, [
    pool,
    query,
    runFilter,
    activeRunObj,
    nicheFilter,
    cityFilter,
    noWebsiteOnly,
    hasWhatsAppOnly,
    dateFilter,
    nowMs,
    p.auditsById,
    sortBy,
  ]);

  const hasFilters =
    Boolean(query.trim()) ||
    runFilter !== "all" ||
    nicheFilter !== "all" ||
    cityFilter !== "all" ||
    dateFilter !== "all" ||
    noWebsiteOnly ||
    hasWhatsAppOnly ||
    showArchived;

  function resetFilters() {
    setQuery("");
    setRunFilter("all");
    setNicheFilter("all");
    setCityFilter("all");
    setDateFilter("all");
    setNoWebsiteOnly(false);
    setHasWhatsAppOnly(false);
    setShowArchived(false);
    if (searchParams.get("run")) {
      router.replace("/app/leads");
    }
  }

  async function handleArchive(lead: Lead) {
    setBusyId(lead.id);
    try {
      await p.archiveLead(lead.id, !lead.archived);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(leadId: string) {
    setBusyId(leadId);
    try {
      await p.deleteLead(leadId);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="Saved workspace"
        title="All leads"
        subtitle={
          activeRunObj
            ? `Filtered to ${activeRunObj.niche} · ${activeRunObj.city}. Switch to All runs to view your full history.`
            : "Every lead accumulated across all your scrape runs, sorted newest first by default."
        }
        action={
          <Link href="/app/scrape" className="dash-btn dash-btn-primary">
            <Search className="h-4 w-4" aria-hidden="true" />
            New scrape
          </Link>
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

      {totalStoredCount === 0 ? (
        <EmptyState
          title="No saved leads yet"
          body="Run a scrape to start building a persistent lead list that carries across every run."
          href="/app/scrape"
          cta="Find leads"
        />
      ) : (
        <>
          <section className="dash-card space-y-3 p-4" aria-label="Filter and sort leads">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative lg:col-span-2">
                <Search
                  className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-ink)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, niche, address, city…"
                  aria-label="Search leads"
                  className="dash-input w-full ps-9"
                />
              </div>
              <select
                value={runFilter}
                onChange={(e) => setRunFilter(e.target.value)}
                aria-label="Filter by run"
                className="dash-input w-full"
              >
                <option value="all">All runs ({p.runs.length})</option>
                {p.runs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.niche} · {r.city} ({r.leadIds.length || r.leadCount})
                  </option>
                ))}
              </select>
              <select
                value={nicheFilter}
                onChange={(e) => setNicheFilter(e.target.value)}
                aria-label="Filter by niche"
                className="dash-input w-full"
              >
                <option value="all">All niches</option>
                {niches.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                aria-label="Filter by city"
                className="dash-input w-full"
              >
                <option value="all">All cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--line)] pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value as DateFilter)}
                  aria-label="Filter by date"
                  className="dash-input py-1.5 text-xs"
                >
                  <option value="all">Any date</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                </select>

                <button
                  type="button"
                  onClick={() => setNoWebsiteOnly((v) => !v)}
                  aria-pressed={noWebsiteOnly}
                  className={`dash-btn rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    noWebsiteOnly
                      ? "border-[var(--blue)] bg-[var(--pale)] text-[var(--blue)]"
                      : "border-[var(--line)] bg-white text-[var(--body)] hover:bg-[var(--cream)]"
                  }`}
                >
                  No website only
                </button>
                <button
                  type="button"
                  onClick={() => setHasWhatsAppOnly((v) => !v)}
                  aria-pressed={hasWhatsAppOnly}
                  className={`dash-btn rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    hasWhatsAppOnly
                      ? "border-[var(--blue)] bg-[var(--pale)] text-[var(--blue)]"
                      : "border-[var(--line)] bg-white text-[var(--body)] hover:bg-[var(--cream)]"
                  }`}
                >
                  Has WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setShowArchived((v) => !v)}
                  aria-pressed={showArchived}
                  className={`dash-btn rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    showArchived
                      ? "border-[var(--blue)] bg-[var(--pale)] text-[var(--blue)]"
                      : "border-[var(--line)] bg-white text-[var(--body)] hover:bg-[var(--cream)]"
                  }`}
                >
                  Show archived{archivedCount > 0 ? ` (${archivedCount})` : ""}
                </button>

                {hasFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="dash-btn px-2 py-1 text-xs font-semibold text-[var(--blue)] hover:underline"
                  >
                    Reset
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="leads-sort" className="text-xs font-medium text-[var(--muted-ink)]">
                  Sort
                </label>
                <select
                  id="leads-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="dash-input py-1.5 text-xs font-semibold"
                >
                  <option value="newest">Newest first</option>
                  <option value="score">Highest score</option>
                  <option value="rating">Highest rating</option>
                  <option value="reviews">Most reviews</option>
                </select>
              </div>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-ink)]">
            <span>
              Showing <AnimatedNumber value={scoredRows.length} className="font-semibold text-[var(--ink)]" /> of{" "}
              <span className="font-semibold tabular-nums text-[var(--ink)]">{p.allLeads.length}</span> active saved lead
              {p.allLeads.length === 1 ? "" : "s"}
            </span>
            <span>
              Sorted by{" "}
              <span className="font-semibold text-[var(--ink)]">
                {sortBy === "newest"
                  ? "Newest first"
                  : sortBy === "score"
                    ? "Highest score"
                    : sortBy === "rating"
                      ? "Highest rating"
                      : "Most reviews"}
              </span>
            </span>
          </div>

          {scoredRows.length === 0 ? (
            <div className="dash-card border-dashed px-6 py-10 text-center">
              <h2 className="font-display text-lg text-[var(--ink)]">No leads match these filters</h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--muted-ink)]">
                Try clearing your search or switching back to all runs.
              </p>
              <button type="button" onClick={resetFilters} className="dash-btn dash-btn-secondary mt-4">
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {scoredRows.map(({ lead, score }) => {
                const status = p.meta[lead.id]?.status ?? "New";
                const runCount = lead.runIds?.length ?? 1;
                const demo = isDemoLead(lead);
                const hasSite = Boolean(lead.website?.trim());
                const isBusy = busyId === lead.id;
                const confirmingDelete = confirmDeleteId === lead.id;

                return (
                  <li
                    key={lead.id}
                    className={`dash-card dash-card-interactive p-4 ${lead.archived ? "opacity-75" : ""}`}
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/app/leads/${lead.id}`}
                            className="truncate font-display text-base text-[var(--ink)] hover:text-[var(--blue)]"
                          >
                            {lead.name}
                          </Link>
                          {demo ? (
                            <span className="rounded-full bg-[var(--warn-bg)] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-[var(--warn-fg)]">
                              Demo
                            </span>
                          ) : null}
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              hasSite
                                ? "bg-[var(--cream)] text-[var(--body)]"
                                : "bg-[var(--pale)] text-[var(--blue)]"
                            }`}
                          >
                            <Globe className="h-3 w-3" aria-hidden="true" />
                            {hasSite ? "Has site" : "No site"}
                          </span>
                          {runCount > 1 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cream)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink)]">
                              <Layers className="h-3 w-3 text-[var(--blue)]" aria-hidden="true" />
                              Seen in {runCount} runs
                            </span>
                          ) : null}
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              status === "Won"
                                ? "bg-[var(--success-bg)] text-[var(--success-fg)]"
                                : status === "Contacted" || status === "Replied"
                                  ? "bg-[var(--pale)] text-[var(--blue)]"
                                  : status === "Lost"
                                    ? "bg-[var(--cream)] text-[var(--muted-ink)]"
                                    : "bg-[var(--canvas)] text-[var(--body)] ring-1 ring-inset ring-[var(--line)]"
                            }`}
                          >
                            {status}
                          </span>
                          {lead.archived ? (
                            <span className="rounded-full bg-[var(--cream)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted-ink)]">
                              Archived
                            </span>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted-ink)]">
                          <span>{lead.category || "Uncategorized"}</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                            {lead.city || "Unknown city"}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Star className="h-3 w-3 shrink-0 text-[var(--warn-fg)]" aria-hidden="true" />
                            {lead.rating ?? "—"} ({lead.reviewsCount ?? 0} reviews)
                          </span>
                          {lead.whatsapp ? (
                            <span className="inline-flex items-center gap-1 text-[var(--success-fg)]">
                              <MessageCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                              WhatsApp
                            </span>
                          ) : null}
                          <span className="font-mono font-semibold tabular-nums text-[var(--ink)]">
                            Score: {score !== null ? score : "—"}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <Link
                          href={`/app/leads/${lead.id}`}
                          className="dash-btn dash-btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View
                        </Link>
                        {lead.archived ? (
                          <span className="px-1 text-[11px] text-[var(--muted-ink)]">
                            Restore to build or draft outreach
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                p.openLeadInWorkflow(lead.id);
                                router.push("/app/build");
                              }}
                              className="dash-btn dash-btn-secondary px-2.5 py-1.5 text-xs"
                            >
                              <Hammer className="h-3.5 w-3.5" aria-hidden="true" />
                              Build
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                p.openLeadInWorkflow(lead.id);
                                router.push("/app/outreach");
                              }}
                              className="dash-btn dash-btn-secondary px-2.5 py-1.5 text-xs"
                            >
                              <Send className="h-3.5 w-3.5" aria-hidden="true" />
                              Outreach
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleArchive(lead)}
                          aria-label={lead.archived ? `Restore ${lead.name}` : `Archive ${lead.name}`}
                          className="dash-btn dash-btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          {lead.archived ? (
                            <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {lead.archived ? "Restore" : "Archive"}
                        </button>
                        {confirmingDelete ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDelete(lead.id)}
                              className="dash-btn rounded-full bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(null)}
                              className="dash-btn dash-btn-secondary px-2 py-1.5 text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(lead.id)}
                            aria-label={`Delete ${lead.name}`}
                            className="dash-btn rounded-full border border-[var(--line)] bg-white p-1.5 text-[var(--muted-ink)] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function LeadsSearchParamsGate() {
  const searchParams = useSearchParams();
  const runParam = searchParams.get("run") || "all";
  return <AllLeadsInner key={runParam} initialRun={runParam} />;
}

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="dash-card p-6 text-sm text-[var(--muted-ink)]">Loading saved leads…</div>
      }
    >
      <LeadsSearchParamsGate />
    </Suspense>
  );
}
