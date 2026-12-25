"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import seed from "@/data/leads-seed.json";
import {
  applyIncomingLeadsWithLimit,
  buildCompactWorkspaceState,
  computeDedupeKey,
  computeStableLeadId,
  isDemoLead,
  mergeLeadRecord,
  normalizeLegacyWorkspaceState,
} from "@/lib/leads-store";
import { bindAccountStorage, migrateStorage, readPrefs, runStorageKey, writePrefs } from "@/lib/session";
import {
  getLoadedWorkspace,
  queueWorkspaceSave,
  setWorkspaceSaveListener,
} from "@/lib/workspace-sync";
import { useWorkspaceReady } from "@/components/AccountScope";
import type {
  AuditResult,
  Lead,
  SavedLeadRecord,
  SavedLeadsUpsertStats,
  SavedRun,
} from "@/lib/types";

export type LeadStatus = "New" | "Contacted" | "Replied" | "Won" | "Lost";

export type LeadMeta = {
  status: LeadStatus;
  demoUrl: string;
  demoBuilt: boolean;
  timeline: { at: string; status: LeadStatus }[];
  contactedAt?: string;
};

export type Activity = { id: string; at: string; label: string; tone: "queued" | "done" | "paused" };

export type CommitScrapeRunPayload = {
  leads: Lead[];
  niche: string;
  city: string;
  country?: string;
  runId?: string | null;
  planAtTime?: string;
  source: "live" | "demo";
  savedStats?: SavedLeadsUpsertStats | null;
};

type RunState = {
  niche: string;
  city: string;
  count: number;
  activeRunId: string | null;
  leadsById: Record<string, Lead>;
  auditsById: Record<string, AuditResult>;
  selectedId: string | null;
  selectedStyles: Record<string, string>;
  selectedArchetypes: Record<string, string>;
  platform: string;
  meta: Record<string, LeadMeta>;
  activity: Activity[];
  runs: SavedRun[];
};

const EMPTY: RunState = {
  niche: "Dentist",
  city: "Bandra, Mumbai",
  count: 12,
  activeRunId: null,
  leadsById: {},
  auditsById: {},
  selectedId: null,
  selectedStyles: {},
  selectedArchetypes: {},
  platform: "lovable",
  meta: {},
  activity: [],
  runs: [],
};

const VALID_STATUSES = new Set<LeadStatus>(["New", "Contacted", "Replied", "Won", "Lost"]);

function defaultLeadMeta(): LeadMeta {
  return {
    status: "New",
    demoUrl: "",
    demoBuilt: false,
    timeline: [{ at: new Date().toISOString(), status: "New" }],
  };
}

function normalizeLeadMeta(raw: unknown): LeadMeta {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return defaultLeadMeta();
  const obj = raw as Record<string, unknown>;
  const rawStatus = obj.status;
  const status: LeadStatus =
    typeof rawStatus === "string" && VALID_STATUSES.has(rawStatus as LeadStatus)
      ? (rawStatus as LeadStatus)
      : "New";
  const rawTimeline = Array.isArray(obj.timeline) ? obj.timeline : [];
  const timeline: LeadMeta["timeline"] = rawTimeline
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const e = entry as Record<string, unknown>;
      const st = e.status;
      if (typeof e.at !== "string" || typeof st !== "string" || !VALID_STATUSES.has(st as LeadStatus)) {
        return null;
      }
      return { at: e.at, status: st as LeadStatus };
    })
    .filter((x): x is { at: string; status: LeadStatus } => x !== null);
  return {
    status,
    demoUrl: typeof obj.demoUrl === "string" ? obj.demoUrl : "",
    demoBuilt: Boolean(obj.demoBuilt),
    timeline,
    contactedAt: typeof obj.contactedAt === "string" ? obj.contactedAt : undefined,
  };
}

function normalizeMetaMap(raw: Record<string, unknown>): Record<string, LeadMeta> {
  const out: Record<string, LeadMeta> = {};
  for (const [id, val] of Object.entries(raw)) {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      out[id] = normalizeLeadMeta(val);
    }
  }
  return out;
}

function sortLeadsNewestFirst(list: Lead[]): Lead[] {
  return [...list].sort((a, b) => {
    const ta = Date.parse(a.lastSeenAt || a.firstSeenAt || "") || 0;
    const tb = Date.parse(b.lastSeenAt || b.firstSeenAt || "") || 0;
    if (tb !== ta) return tb - ta;
    return a.name.localeCompare(b.name);
  });
}

function sortRunsNewestFirst(runs: SavedRun[]): SavedRun[] {
  return [...runs].sort((a, b) => {
    const ta = Date.parse(a.createdAt || "") || 0;
    const tb = Date.parse(b.createdAt || "") || 0;
    return tb - ta;
  });
}

function isDemoRun(run: SavedRun, leadsById: Record<string, Lead>): boolean {
  if (run.mode === "demo") return true;
  if (run.leadIds.length === 0) return false;
  return run.leadIds.every((id) => {
    const lead = leadsById[id];
    return lead ? isDemoLead(lead) : isDemoLead({ id });
  });
}

function hydrateFromSources(
  savedLeads: SavedLeadRecord[],
  savedRuns: SavedRun[],
  rawState: unknown,
): RunState {
  const prefs = readPrefs();
  const normalized = rawState ? normalizeLegacyWorkspaceState(rawState) : null;

  const baseMeta = normalized ? normalizeMetaMap(normalized.meta) : {};
  const baseStyles = normalized ? { ...normalized.selectedStyles } : {};
  const baseArchetypes = normalized ? { ...normalized.selectedArchetypes } : {};
  const baseActivity = normalized ? [...normalized.activity] : [];

  let leadsById: Record<string, Lead> = normalized ? { ...normalized.leadsById } : {};
  let auditsById: Record<string, AuditResult> = normalized ? { ...normalized.auditsById } : {};
  let runs: SavedRun[] = normalized ? [...normalized.runs] : [];
  let activeRunId: string | null = normalized?.activeRunId ?? null;
  let selectedId: string | null = normalized?.selectedId ?? null;

  if (savedLeads.length > 0 || savedRuns.length > 0) {
    const dbLeadsById: Record<string, Lead> = {};
    const dbAuditsById: Record<string, AuditResult> = {};
    let dbSelectedId: string | null = null;

    for (const rec of savedLeads) {
      const lead: Lead = {
        ...rec.lead,
        id: rec.id,
        dedupeKey: rec.dedupeKey,
        placeId: rec.placeId ?? rec.lead.placeId,
        firstRunId: rec.firstRunId ?? rec.lead.firstRunId,
        lastRunId: rec.lastRunId ?? rec.lead.lastRunId,
        runIds: rec.runIds.length > 0 ? rec.runIds : (rec.lead.runIds ?? []),
        country: rec.country ?? rec.lead.country,
        source: rec.source,
        archived: rec.archived,
        firstSeenAt: rec.firstSeenAt,
        lastSeenAt: rec.lastSeenAt,
      };
      dbLeadsById[rec.id] = lead;

      if (rec.audit && typeof rec.audit === "object") {
        dbAuditsById[rec.id] = { ...rec.audit, leadId: rec.id };
      }
      if (rec.outreachState && typeof rec.outreachState === "object") {
        baseMeta[rec.id] = normalizeLeadMeta(rec.outreachState);
      }
      if (rec.buildState && typeof rec.buildState === "object") {
        const bs = rec.buildState as Record<string, unknown>;
        if (typeof bs.styleId === "string" && bs.styleId) baseStyles[rec.id] = bs.styleId;
        if (typeof bs.archetypeId === "string" && bs.archetypeId) baseArchetypes[rec.id] = bs.archetypeId;
      }
      if (rec.selected && !dbSelectedId) dbSelectedId = rec.id;
    }

    const hasRealSavedLeads = savedLeads.some((rec) => rec.source === "live");
    if (hasRealSavedLeads) {
      // Never mix demo seed leads with real saved live leads.
      const mergedLeads: Record<string, Lead> = {};
      for (const [id, lead] of Object.entries(leadsById)) {
        if (!isDemoLead(lead)) mergedLeads[id] = lead;
      }
      Object.assign(mergedLeads, dbLeadsById);
      leadsById = mergedLeads;

      const mergedAudits: Record<string, AuditResult> = {};
      for (const [id, audit] of Object.entries(auditsById)) {
        if (!isDemoLead(leadsById[id] ?? { id })) mergedAudits[id] = audit;
      }
      Object.assign(mergedAudits, dbAuditsById);
      auditsById = mergedAudits;
    } else if (savedLeads.length > 0) {
      leadsById = { ...leadsById, ...dbLeadsById };
      auditsById = { ...auditsById, ...dbAuditsById };
    }

    if (savedRuns.length > 0) {
      const normalizedById = new Map(runs.map((r) => [r.id, r]));
      const mergedRunsById = new Map<string, SavedRun>();

      for (const dbRun of savedRuns) {
        const normRun = normalizedById.get(dbRun.id);
        const dbLeadIds =
          savedLeads.length > 0
            ? dbRun.leadIds.filter((id) => Boolean(leadsById[id]))
            : dbRun.leadIds;
        const dbHasMatchingLeads = dbLeadIds.length > 0;
        const normHasMatchingLeads = normRun ? normRun.leadIds.some((id) => Boolean(leadsById[id])) : false;
        if (savedLeads.length > 0 && dbRun.leadIds.length > 0 && dbLeadIds.length === 0) {
          mergedRunsById.set(dbRun.id, {
            ...dbRun,
            leadIds: [],
            leadCount: 0,
          });
        } else if (!dbHasMatchingLeads && normRun && normHasMatchingLeads) {
          const normLeadIds =
            savedLeads.length > 0
              ? normRun.leadIds.filter((id) => Boolean(leadsById[id]))
              : normRun.leadIds;
          mergedRunsById.set(dbRun.id, {
            ...normRun,
            leadIds: normLeadIds,
            leadCount: normLeadIds.length,
          });
        } else {
          const resolvedLeadIds =
            dbLeadIds.length > 0
              ? dbLeadIds
              : (savedLeads.length > 0
                  ? (normRun?.leadIds ?? []).filter((id) => Boolean(leadsById[id]))
                  : (normRun?.leadIds ?? []));
          mergedRunsById.set(dbRun.id, {
            ...dbRun,
            leadIds: resolvedLeadIds,
            leadCount: savedLeads.length > 0 ? resolvedLeadIds.length : dbRun.leadCount,
          });
        }
      }

      for (const normRun of runs) {
        if (mergedRunsById.has(normRun.id)) continue;
        if (hasRealSavedLeads && isDemoRun(normRun, leadsById)) continue;
        mergedRunsById.set(normRun.id, normRun);
      }

      runs = sortRunsNewestFirst(Array.from(mergedRunsById.values()));
    } else if (hasRealSavedLeads) {
      runs = runs.filter((r) => !isDemoRun(r, leadsById));
    }

    if (!selectedId || !leadsById[selectedId]) {
      selectedId = dbSelectedId && leadsById[dbSelectedId] ? dbSelectedId : null;
    }
  } else {
    // No saved_leads rows yet — still prevent mixing Bandra demo seed leads with live legacy leads.
    const hasLiveLeads = Object.values(leadsById).some((l) => !isDemoLead(l));
    if (hasLiveLeads) {
      for (const [id, lead] of Object.entries(leadsById)) {
        if (isDemoLead(lead)) {
          delete leadsById[id];
          delete auditsById[id];
        }
      }
      runs = runs.filter((r) => !isDemoRun(r, leadsById));
    }
    runs = sortRunsNewestFirst(runs);
  }

  if (!activeRunId || !runs.some((r) => r.id === activeRunId)) {
    activeRunId = runs[0]?.id ?? null;
  }

  const baseNiche = normalized?.niche || prefs.niches[0] || EMPTY.niche;
  const baseCity = normalized?.city || prefs.city || EMPTY.city;
  const baseCount = normalized?.count || prefs.count || EMPTY.count;
  const basePlatform = normalized?.platform || prefs.platform || EMPTY.platform;

  return {
    niche: prefs.applyOnboardingTarget ? (prefs.niches[0] || baseNiche) : baseNiche,
    city: prefs.applyOnboardingTarget ? (prefs.city || baseCity) : baseCity,
    count: prefs.applyOnboardingTarget ? (prefs.count || baseCount) : baseCount,
    activeRunId,
    leadsById,
    auditsById,
    selectedId: selectedId && leadsById[selectedId] ? selectedId : null,
    selectedStyles: baseStyles,
    selectedArchetypes: baseArchetypes,
    platform: basePlatform,
    meta: baseMeta,
    activity: baseActivity,
    runs,
  };
}

function seedDemoState(current: RunState): RunState {
  const prefs = readPrefs();
  const hasLiveLeads = Object.values(current.leadsById).some((l) => !isDemoLead(l));
  const nowIso = new Date().toISOString();
  const demoRunId = `demo-${Date.now()}`;
  const rawDemoLeads = (seed.leads as Lead[]).map((l) => ({
    ...l,
    source: "demo" as const,
    firstRunId: demoRunId,
    lastRunId: demoRunId,
    runIds: [demoRunId],
    firstSeenAt: nowIso,
    lastSeenAt: nowIso,
    archived: false,
  }));
  const demoLeadsById: Record<string, Lead> = {};
  for (const lead of rawDemoLeads) demoLeadsById[lead.id] = lead;
  const demoAuditsById: Record<string, AuditResult> = {};
  for (const [id, audit] of Object.entries(seed.audits as Record<string, AuditResult>)) {
    demoAuditsById[id] = { ...audit, leadId: id };
  }
  const demoRun: SavedRun = {
    id: demoRunId,
    niche: prefs.niches[0] || "Dentist",
    city: prefs.city || "Bandra, Mumbai",
    createdAt: nowIso,
    leadCount: rawDemoLeads.length,
    leadIds: rawDemoLeads.map((l) => l.id),
    mode: "demo",
  };

  if (hasLiveLeads) {
    // Keep existing live leads/audits/runs untouched; isolate demo run separately.
    return {
      ...current,
      niche: demoRun.niche,
      city: demoRun.city,
      count: prefs.count || current.count,
      platform: prefs.platform || current.platform,
      activeRunId: demoRunId,
      leadsById: { ...current.leadsById, ...demoLeadsById },
      auditsById: { ...current.auditsById, ...demoAuditsById },
      selectedId: null,
      runs: [demoRun, ...current.runs],
      activity: [
        { id: demoRunId, at: nowIso, label: "Loaded Bandra demo run", tone: "done" as const },
        ...current.activity,
      ].slice(0, 40),
    };
  }

  return {
    ...EMPTY,
    niche: demoRun.niche,
    city: demoRun.city,
    count: prefs.count || EMPTY.count,
    platform: prefs.platform || EMPTY.platform,
    activeRunId: demoRunId,
    leadsById: demoLeadsById,
    auditsById: demoAuditsById,
    runs: [demoRun],
    activity: [{ id: "seed", at: nowIso, label: "Restored the Bandra seed run", tone: "done" }],
  };
}

type Ctx = {
  hydrated: boolean;
  niche: string;
  city: string;
  count: number;
  platform: string;
  selectedId: string | null;
  selected: Lead | null;
  selectedStyles: Record<string, string>;
  selectedArchetypes: Record<string, string>;
  meta: Record<string, LeadMeta>;
  activity: Activity[];
  // Active-run + compatibility properties
  leads: Lead[];
  audits: Record<string, AuditResult>;
  // Persistent accumulated leads contract
  allLeads: Lead[];
  leadsById: Record<string, Lead>;
  auditsById: Record<string, AuditResult>;
  runs: SavedRun[];
  activeRunId: string | null;
  savedStats: SavedLeadsUpsertStats | null;
  saveError: string | null;
  clearSaveError: () => void;
  commitScrapeRun: (payload: CommitScrapeRunPayload) => void;
  setLeads: (leads: Lead[], niche?: string, city?: string, count?: number) => void;
  setAudits: (audits: Record<string, AuditResult>) => void;
  setSelectedId: (id: string | null) => void;
  setLeadStyle: (leadId: string, styleId: string) => void;
  setLeadArchetype: (leadId: string, archetypeId: string) => void;
  setPlatform: (platform: string) => void;
  updateMeta: (id: string, patch: Partial<LeadMeta>) => void;
  markBuilt: (id: string) => void;
  setStatus: (id: string, status: LeadStatus) => void;
  resetDemo: () => void;
  resumeRun: (runId: string) => void;
  openLeadInWorkflow: (leadId: string) => void;
  archiveLead: (leadId: string, archived: boolean) => Promise<void>;
  deleteLead: (leadId: string) => Promise<void>;
  startNewRun: () => void;
};

const PipelineContext = createContext<Ctx | null>(null);

export function PipelineProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, userId } = useAuth();
  const workspaceReady = useWorkspaceReady();
  const [state, setState] = useState<RunState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  const [hydratedFor, setHydratedFor] = useState<string | null>(null);
  const [savedStats, setSavedStats] = useState<SavedLeadsUpsertStats | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const stateRef = useRef<RunState>(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    setWorkspaceSaveListener((result) => {
      if (result.ok) {
        setSaveError(null);
      } else {
        setSaveError(result.error ?? "Could not save workspace changes.");
      }
    });
    return () => setWorkspaceSaveListener(null);
  }, []);

  useEffect(() => {
    if (!isLoaded || !userId || !workspaceReady) return;
    try {
      bindAccountStorage(userId);
      migrateStorage();
      const loaded = getLoadedWorkspace();
      const key = runStorageKey();
      const rawLocal = key ? localStorage.getItem(key) : null;
      let parsedLocal: unknown = null;
      if (rawLocal) {
        try {
          parsedLocal = JSON.parse(rawLocal);
        } catch {
          parsedLocal = null;
        }
      }
      const sourceState = loaded?.state ?? parsedLocal;
      const next = hydrateFromSources(loaded?.savedLeads ?? [], loaded?.savedRuns ?? [], sourceState);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate run state from server/localStorage after mount
      setState(next);
    } catch {
      setState(EMPTY);
    }
    setHydratedFor(userId);
    setHydrated(true);
  }, [isLoaded, userId, workspaceReady]);

  useEffect(() => {
    if (!hydrated || !userId || hydratedFor !== userId) return;
    bindAccountStorage(userId);
    const key = runStorageKey();
    if (!key) return;
    const compact = buildCompactWorkspaceState(state);
    try {
      localStorage.setItem(key, JSON.stringify(compact));
    } catch {
      // Local storage quota reached; still persist compact state to server.
    }
    queueWorkspaceSave({ state: compact });
    const prefs = readPrefs();
    if (prefs.applyOnboardingTarget) writePrefs({ ...prefs, applyOnboardingTarget: false });
  }, [state, hydrated, userId, hydratedFor]);

  const clearSaveError = useCallback(() => setSaveError(null), []);

  const commitScrapeRun = useCallback((payload: CommitScrapeRunPayload) => {
    const {
      leads: incoming,
      niche: nextNiche,
      city: nextCity,
      country,
      runId: providedRunId,
      planAtTime,
      source,
      savedStats: nextSavedStats = null,
    } = payload;
    if (incoming.length === 0) return;

    const nowIso = new Date().toISOString();
    const runId = providedRunId?.trim() || `${source === "demo" ? "demo" : "run"}-${Date.now()}`;

    setSavedStats(nextSavedStats);

    setState((s) => {
      let nextLeadsById: Record<string, Lead> = { ...s.leadsById };
      let nextAuditsById = s.auditsById;
      let nextMeta = s.meta;
      let nextSelectedStyles = s.selectedStyles;
      let nextSelectedArchetypes = s.selectedArchetypes;
      let nextSelectedId = s.selectedId;
      let baseRuns = s.runs;
      const runLeadIds: string[] = [];

      if (source === "demo") {
        // Keep demo leads strictly isolated from live saved leads.
        for (const raw of incoming) {
          const id = raw.id || `demo-${runLeadIds.length + 1}`;
          const demoLead: Lead = {
            ...raw,
            id,
            source: "demo",
            country: raw.country ?? country,
            firstRunId: raw.firstRunId ?? runId,
            lastRunId: runId,
            runIds: Array.from(new Set([...(raw.runIds ?? []), runId])),
            firstSeenAt: raw.firstSeenAt ?? nowIso,
            lastSeenAt: nowIso,
            archived: false,
          };
          nextLeadsById[id] = demoLead;
          runLeadIds.push(id);
        }
      } else {
        const removedDemoIds = new Set<string>();
        for (const [id, lead] of Object.entries(nextLeadsById)) {
          if (isDemoLead(lead)) {
            removedDemoIds.add(id);
            delete nextLeadsById[id];
          }
        }
        if (removedDemoIds.size > 0) {
          nextAuditsById = { ...s.auditsById };
          nextMeta = { ...s.meta };
          nextSelectedStyles = { ...s.selectedStyles };
          nextSelectedArchetypes = { ...s.selectedArchetypes };
          for (const id of removedDemoIds) {
            delete nextAuditsById[id];
            delete nextMeta[id];
            delete nextSelectedStyles[id];
            delete nextSelectedArchetypes[id];
          }
          if (nextSelectedId && removedDemoIds.has(nextSelectedId)) {
            nextSelectedId = null;
          }
        }
        baseRuns = s.runs.filter((r) => !isDemoRun(r, s.leadsById));

        const taggedIncoming: Lead[] = incoming.map((raw) => {
          const dedupeKey = raw.dedupeKey || computeDedupeKey(raw);
          const stableId = raw.id && !raw.id.startsWith("lead-") && !/^live-\d+$/.test(raw.id)
            ? raw.id
            : computeStableLeadId({ ...raw, dedupeKey, source: "live" });
          return {
            ...raw,
            id: stableId,
            dedupeKey,
            country: raw.country ?? country,
            source: "live" as const,
          };
        });

        if (nextSavedStats && nextSavedStats.skippedForLimit > 0) {
          const applied = applyIncomingLeadsWithLimit(
            nextLeadsById,
            taggedIncoming,
            runId,
            nextSavedStats.limit,
            nowIso,
          );
          nextLeadsById = applied.leadsById;
          for (const u of applied.upsertedLeads) runLeadIds.push(u.id);
        } else {
          const idByDedupeKey = new Map<string, string>();
          for (const existing of Object.values(nextLeadsById)) {
            if (isDemoLead(existing)) continue;
            const key = existing.dedupeKey || computeDedupeKey(existing);
            idByDedupeKey.set(key, existing.id);
          }

          for (const raw of taggedIncoming) {
            const key = raw.dedupeKey || computeDedupeKey(raw);
            const existingId = idByDedupeKey.get(key);
            if (existingId && nextLeadsById[existingId]) {
              const merged = mergeLeadRecord(nextLeadsById[existingId], raw, runId, nowIso);
              nextLeadsById[existingId] = merged;
              if (!runLeadIds.includes(existingId)) runLeadIds.push(existingId);
            } else {
              const created: Lead = {
                ...raw,
                firstRunId: raw.firstRunId ?? runId,
                lastRunId: runId,
                runIds: Array.from(new Set([...(raw.runIds ?? []), runId])),
                firstSeenAt: raw.firstSeenAt ?? nowIso,
                lastSeenAt: nowIso,
                archived: false,
              };
              nextLeadsById[created.id] = created;
              idByDedupeKey.set(key, created.id);
              if (!runLeadIds.includes(created.id)) runLeadIds.push(created.id);
            }
          }
        }
      }

      const uniqueRunLeadIds = Array.from(new Set(runLeadIds));
      const newRun: SavedRun = {
        id: runId,
        niche: nextNiche,
        city: nextCity,
        country: country || undefined,
        createdAt: nowIso,
        leadCount: uniqueRunLeadIds.length,
        leadIds: uniqueRunLeadIds,
        planAtTime,
        mode: source,
      };

      const nextRuns = sortRunsNewestFirst([
        newRun,
        ...baseRuns.filter((r) => r.id !== runId),
      ]);

      const activityLabel =
        nextSavedStats && (nextSavedStats.addedCount > 0 || nextSavedStats.updatedCount > 0)
          ? `Scraped ${nextCity}: +${nextSavedStats.addedCount} new, ${nextSavedStats.updatedCount} updated`
          : `Found ${uniqueRunLeadIds.length} leads in ${nextCity}`;

      return {
        ...s,
        niche: nextNiche,
        city: nextCity,
        activeRunId: runId,
        selectedId: nextSelectedId,
        leadsById: nextLeadsById,
        auditsById: nextAuditsById,
        meta: nextMeta,
        selectedStyles: nextSelectedStyles,
        selectedArchetypes: nextSelectedArchetypes,
        // Never wipe live auditsById, meta, selectedStyles, selectedArchetypes, or previous runs!
        runs: nextRuns,
        activity: [
          { id: runId, at: nowIso, label: activityLabel, tone: "done" as const },
          ...s.activity,
        ].slice(0, 40),
      };
    });
  }, []);

  const setLeads = useCallback(
    (leads: Lead[], niche?: string, city?: string, count?: number) => {
      if (leads.length === 0) return;
      const cur = stateRef.current;
      const hasDemo = leads.every((l) => isDemoLead(l));
      commitScrapeRun({
        leads,
        niche: niche ?? cur.niche,
        city: city ?? cur.city,
        source: hasDemo ? "demo" : "live",
        planAtTime: undefined,
        savedStats: null,
        runId: undefined,
      });
      if (typeof count === "number" && Number.isFinite(count) && count > 0) {
        setState((s) => ({ ...s, count }));
      }
    },
    [commitScrapeRun],
  );

  const setAudits = useCallback((incoming: Record<string, AuditResult>) => {
    const incomingEntries = Object.entries(incoming);
    if (incomingEntries.length === 0) return;
    setState((s) => {
      const nextAuditsById: Record<string, AuditResult> = { ...s.auditsById };
      for (const [id, audit] of incomingEntries) {
        nextAuditsById[id] = { ...audit, leadId: id };
      }
      const nowIso = new Date().toISOString();
      const latest = s.activity[0];
      const coalesceAuditActivity =
        latest &&
        latest.id.startsWith("audit-") &&
        Date.now() - Date.parse(latest.at) < 10_000;
      const auditedLabel = `Audited ${Object.keys(nextAuditsById).length} leads`;
      const nextActivity = coalesceAuditActivity
        ? [{ ...latest, at: nowIso, label: auditedLabel }, ...s.activity.slice(1)]
        : [{ id: `audit-${Date.now()}`, at: nowIso, label: auditedLabel, tone: "done" as const }, ...s.activity].slice(0, 40);
      return {
        ...s,
        auditsById: nextAuditsById,
        activity: nextActivity,
      };
    });
  }, []);

  const resumeRun = useCallback((runId: string) => {
    setState((s) => {
      const run = s.runs.find((r) => r.id === runId);
      if (!run) return s;
      const selectedStillInRun = s.selectedId && run.leadIds.includes(s.selectedId);
      return {
        ...s,
        activeRunId: run.id,
        niche: run.niche,
        city: run.city,
        selectedId: selectedStillInRun ? s.selectedId : null,
      };
    });
  }, []);

  const openLeadInWorkflow = useCallback((leadId: string) => {
    setState((s) => {
      const lead = s.leadsById[leadId];
      if (!lead) return s;
      const candidateRunIds = [lead.lastRunId, ...(lead.runIds ?? [])].filter(
        (id): id is string => typeof id === "string" && id.trim().length > 0,
      );
      const matchingRun = candidateRunIds
        .map((id) => s.runs.find((r) => r.id === id))
        .find((r): r is SavedRun => Boolean(r))
        ?? s.runs.find((r) => r.leadIds.includes(leadId));
      return {
        ...s,
        selectedId: leadId,
        activeRunId: matchingRun ? matchingRun.id : s.activeRunId,
        niche: matchingRun ? matchingRun.niche : s.niche,
        city: matchingRun ? matchingRun.city : s.city,
        activity: [
          { id: `sel-${Date.now()}`, at: new Date().toISOString(), label: "Selected a prospect", tone: "queued" as const },
          ...s.activity,
        ].slice(0, 40),
      };
    });
  }, []);

  const archiveLead = useCallback(async (leadId: string, archived: boolean) => {
    const existing = stateRef.current.leadsById[leadId];
    if (!existing) return;

    const prevArchived = Boolean(existing.archived);
    setState((s) => {
      const cur = s.leadsById[leadId];
      if (!cur) return s;
      return {
        ...s,
        leadsById: {
          ...s.leadsById,
          [leadId]: { ...cur, archived },
        },
        activity: [
          {
            id: `arch-${Date.now()}`,
            at: new Date().toISOString(),
            label: `${archived ? "Archived" : "Restored"} ${cur.name}`,
            tone: "queued" as const,
          },
          ...s.activity,
        ].slice(0, 40),
      };
    });

    if (isDemoLead(existing)) return;

    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(leadId)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ archived }),
      });
      if (!res.ok) {
        let message = `Could not ${archived ? "archive" : "restore"} lead (${res.status}).`;
        try {
          const json = (await res.json()) as { error?: unknown };
          if (typeof json.error === "string" && json.error.trim()) message = json.error;
        } catch {
          // Keep fallback message.
        }
        setState((s) => {
          const cur = s.leadsById[leadId];
          if (!cur) return s;
          return { ...s, leadsById: { ...s.leadsById, [leadId]: { ...cur, archived: prevArchived } } };
        });
        setSaveError(message);
      } else {
        setSaveError(null);
      }
    } catch {
      setState((s) => {
        const cur = s.leadsById[leadId];
        if (!cur) return s;
        return { ...s, leadsById: { ...s.leadsById, [leadId]: { ...cur, archived: prevArchived } } };
      });
      setSaveError("Could not reach the server to update this lead.");
    }
  }, []);

  const deleteLead = useCallback(async (leadId: string) => {
    const snapshot = stateRef.current;
    const existing = snapshot.leadsById[leadId];
    if (!existing) return;

    const prevAudit = snapshot.auditsById[leadId];
    const prevMeta = snapshot.meta[leadId];
    const prevStyle = snapshot.selectedStyles[leadId];
    const prevArch = snapshot.selectedArchetypes[leadId];
    const prevSelectedId = snapshot.selectedId;
    const prevRuns = snapshot.runs;

    setState((s) => {
      const nextLeadsById = { ...s.leadsById };
      delete nextLeadsById[leadId];
      const nextAuditsById = { ...s.auditsById };
      delete nextAuditsById[leadId];
      const nextMeta = { ...s.meta };
      delete nextMeta[leadId];
      const nextStyles = { ...s.selectedStyles };
      delete nextStyles[leadId];
      const nextArchetypes = { ...s.selectedArchetypes };
      delete nextArchetypes[leadId];
      const nextRuns = s.runs.map((r) => {
        if (!r.leadIds.includes(leadId)) return r;
        const leadIds = r.leadIds.filter((id) => id !== leadId);
        return { ...r, leadIds, leadCount: leadIds.length };
      });
      return {
        ...s,
        leadsById: nextLeadsById,
        auditsById: nextAuditsById,
        meta: nextMeta,
        selectedStyles: nextStyles,
        selectedArchetypes: nextArchetypes,
        selectedId: s.selectedId === leadId ? null : s.selectedId,
        runs: nextRuns,
        activity: [
          { id: `del-${Date.now()}`, at: new Date().toISOString(), label: `Deleted ${existing.name}`, tone: "queued" as const },
          ...s.activity,
        ].slice(0, 40),
      };
    });

    if (isDemoLead(existing)) return;

    const rollback = (message: string) => {
      setState((s) => ({
        ...s,
        leadsById: { ...s.leadsById, [leadId]: existing },
        auditsById: prevAudit ? { ...s.auditsById, [leadId]: prevAudit } : s.auditsById,
        meta: prevMeta ? { ...s.meta, [leadId]: prevMeta } : s.meta,
        selectedStyles: prevStyle ? { ...s.selectedStyles, [leadId]: prevStyle } : s.selectedStyles,
        selectedArchetypes: prevArch ? { ...s.selectedArchetypes, [leadId]: prevArch } : s.selectedArchetypes,
        selectedId: prevSelectedId === leadId ? leadId : s.selectedId,
        runs: prevRuns,
      }));
      setSaveError(message);
    };

    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(leadId)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        let message = `Could not delete lead (${res.status}).`;
        try {
          const json = (await res.json()) as { error?: unknown };
          if (typeof json.error === "string" && json.error.trim()) message = json.error;
        } catch {
          // Keep fallback message.
        }
        rollback(message);
      } else {
        setSaveError(null);
      }
    } catch {
      rollback("Could not reach the server to delete this lead.");
    }
  }, []);

  const allLeads = useMemo(() => {
    const values = Object.values(state.leadsById);
    const hasLive = values.some((l) => !isDemoLead(l));
    const filtered = values.filter((l) => {
      if (l.archived) return false;
      if (hasLive && isDemoLead(l)) return false;
      return true;
    });
    return sortLeadsNewestFirst(filtered);
  }, [state.leadsById]);

  const activeLeads = useMemo(() => {
    if (state.activeRunId) {
      const run = state.runs.find((r) => r.id === state.activeRunId);
      if (run) {
        return run.leadIds
          .map((id) => state.leadsById[id])
          .filter((l): l is Lead => Boolean(l && !l.archived));
      }
    }
    return allLeads;
  }, [state.activeRunId, state.runs, state.leadsById, allLeads]);

  const selected = useMemo(
    () => (state.selectedId ? (state.leadsById[state.selectedId] ?? null) : null),
    [state.selectedId, state.leadsById],
  );

  const value = useMemo<Ctx>(
    () => ({
      hydrated,
      niche: state.niche,
      city: state.city,
      count: state.count,
      platform: state.platform,
      selectedId: state.selectedId,
      selected,
      selectedStyles: state.selectedStyles,
      selectedArchetypes: state.selectedArchetypes,
      meta: state.meta,
      activity: state.activity,
      leads: activeLeads,
      audits: state.auditsById,
      allLeads,
      leadsById: state.leadsById,
      auditsById: state.auditsById,
      runs: state.runs,
      activeRunId: state.activeRunId,
      savedStats,
      saveError,
      clearSaveError,
      commitScrapeRun,
      setLeads,
      setAudits,
      setSelectedId: (id) =>
        setState((s) => ({
          ...s,
          selectedId: id,
          activity: id
            ? [{ id: `sel-${Date.now()}`, at: new Date().toISOString(), label: "Selected a prospect", tone: "queued" as const }, ...s.activity].slice(0, 40)
            : s.activity,
        })),
      setLeadStyle: (leadId, styleId) =>
        setState((s) => ({
          ...s,
          selectedStyles: { ...(s.selectedStyles ?? {}), [leadId]: styleId },
        })),
      setLeadArchetype: (leadId, archetypeId) =>
        setState((s) => ({
          ...s,
          selectedArchetypes: { ...(s.selectedArchetypes ?? {}), [leadId]: archetypeId },
        })),
      setPlatform: (platform) => setState((s) => ({ ...s, platform })),
      updateMeta: (id, patch) =>
        setState((s) => {
          const prev = s.meta[id] ?? defaultLeadMeta();
          return { ...s, meta: { ...s.meta, [id]: { ...prev, ...patch } } };
        }),
      markBuilt: (id) =>
        setState((s) => {
          const prev = s.meta[id] ?? defaultLeadMeta();
          return {
            ...s,
            meta: { ...s.meta, [id]: { ...prev, demoBuilt: true } },
            activity: [{ id: `build-${Date.now()}`, at: new Date().toISOString(), label: "Copied a build prompt", tone: "done" as const }, ...s.activity].slice(0, 40),
          };
        }),
      setStatus: (id, status) =>
        setState((s) => {
          const prev = s.meta[id] ?? { status: "New", demoUrl: "", demoBuilt: false, timeline: [] };
          return {
            ...s,
            meta: {
              ...s.meta,
              [id]: {
                ...prev,
                status,
                contactedAt: status === "Contacted" ? new Date().toISOString() : prev.contactedAt,
                timeline: [...prev.timeline, { at: new Date().toISOString(), status }],
              },
            },
            activity: [{ id: `st-${Date.now()}`, at: new Date().toISOString(), label: `Marked a lead ${status}`, tone: status === "Replied" || status === "Won" ? "done" as const : "queued" as const }, ...s.activity].slice(0, 40),
          };
        }),
      resetDemo: () => setState((s) => seedDemoState(s)),
      resumeRun,
      openLeadInWorkflow,
      archiveLead,
      deleteLead,
      startNewRun: () =>
        setState((s) => ({
          ...s,
          activeRunId: null,
          selectedId: null,
        })),
    }),
    [
      state,
      hydrated,
      selected,
      activeLeads,
      allLeads,
      savedStats,
      saveError,
      clearSaveError,
      commitScrapeRun,
      setLeads,
      setAudits,
      resumeRun,
      openLeadInWorkflow,
      archiveLead,
      deleteLead,
    ],
  );

  return <PipelineContext.Provider value={value}>{children}</PipelineContext.Provider>;
}

export function usePipeline() {
  const ctx = useContext(PipelineContext);
  if (!ctx) throw new Error("usePipeline must be used inside PipelineProvider");
  return ctx;
}
