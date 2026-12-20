"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import seed from "@/data/leads-seed.json";
import { bindAccountStorage, migrateStorage, readPrefs, runStorageKey, writePrefs } from "@/lib/session";
import { queueWorkspaceSave } from "@/lib/workspace-sync";
import { useWorkspaceReady } from "@/components/AccountScope";
import type { AuditResult, Lead } from "@/lib/types";

export type LeadStatus = "New" | "Contacted" | "Replied" | "Won" | "Lost";

export type LeadMeta = {
  status: LeadStatus;
  demoUrl: string;
  demoBuilt: boolean;
  timeline: { at: string; status: LeadStatus }[];
  contactedAt?: string;
};

export type Activity = { id: string; at: string; label: string; tone: "queued" | "done" | "paused" };

export type SavedRun = {
  id: string;
  niche: string;
  city: string;
  date: string;
  leadCount: number;
  topScore: number;
  leads: Lead[];
  audits: Record<string, AuditResult>;
};

type RunState = {
  niche: string;
  city: string;
  count: number;
  leads: Lead[];
  audits: Record<string, AuditResult>;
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
  leads: [],
  audits: {},
  selectedId: null,
  selectedStyles: {},
  selectedArchetypes: {},
  platform: "lovable",
  meta: {},
  activity: [],
  runs: [],
};

type Ctx = RunState & {
  hydrated: boolean;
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
  resumeRun: (id: string) => void;
  startNewRun: () => void;
};

const PipelineContext = createContext<Ctx | null>(null);

function seedState(): RunState {
  const prefs = readPrefs();
  return {
    ...EMPTY,
    niche: prefs.niches[0] || "Dentist",
    city: prefs.city || "Bandra, Mumbai",
    count: prefs.count || 12,
    platform: prefs.platform || "lovable",
    leads: seed.leads as Lead[],
    audits: seed.audits as Record<string, AuditResult>,
    activity: [{ id: "seed", at: new Date().toISOString(), label: "Restored the Bandra seed run", tone: "done" }],
  };
}

export function PipelineProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded, userId } = useAuth();
  const workspaceReady = useWorkspaceReady();
  const [state, setState] = useState<RunState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  const [hydratedFor, setHydratedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoaded || !userId || !workspaceReady) return;
    try {
      bindAccountStorage(userId);
      migrateStorage();
      const key = runStorageKey();
      const raw = key ? localStorage.getItem(key) : null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- run state hydrates from localStorage after mount
      const prefs = readPrefs();
      const parsed = raw ? (JSON.parse(raw) as Partial<RunState>) : null;
      const saved = parsed
        ? {
            ...EMPTY,
            ...parsed,
            selectedStyles: parsed.selectedStyles ?? {},
            selectedArchetypes: parsed.selectedArchetypes ?? {},
          }
        : null;
      const base = saved ?? {
        ...EMPTY,
        niche: prefs.niches[0] || EMPTY.niche,
        city: prefs.city || EMPTY.city,
        count: prefs.count || EMPTY.count,
        platform: prefs.platform || EMPTY.platform,
      };
      if (prefs.applyOnboardingTarget) {
        setState({
          ...base,
          niche: prefs.niches[0] || base.niche,
          city: prefs.city || base.city,
          count: prefs.count || base.count,
        });
      } else if (saved) {
        setState(saved);
      } else {
        setState(base);
      }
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
    localStorage.setItem(key, JSON.stringify(state));
    queueWorkspaceSave({ state });
    const prefs = readPrefs();
    if (prefs.applyOnboardingTarget) writePrefs({ ...prefs, applyOnboardingTarget: false });
  }, [state, hydrated]);

  const setLeads = useCallback((leads: Lead[], niche?: string, city?: string, count?: number) => {
    setState((s) => {
      if (leads.length === 0) return { ...s, leads };
      const nextNiche = niche ?? s.niche;
      const nextCity = city ?? s.city;
      const run: SavedRun = {
        id: `run-${Date.now()}`,
        niche: nextNiche,
        city: nextCity,
        date: new Date().toISOString(),
        leadCount: leads.length,
        topScore: 0,
        leads,
        audits: {},
      };
      const recent = s.runs[0] && Date.now() - new Date(s.runs[0].date).getTime() < 8000;
      return {
        ...s,
        leads,
        audits: recent ? s.audits : {},
        selectedId: recent ? s.selectedId : null,
        niche: nextNiche,
        city: nextCity,
        count: count ?? s.count,
        runs: recent ? [{ ...s.runs[0], leads, leadCount: leads.length }, ...s.runs.slice(1)] : [run, ...s.runs].slice(0, 12),
        activity: recent ? s.activity : [{ id: run.id, at: run.date, label: `Found ${leads.length} leads in ${nextCity}`, tone: "done" as const }, ...s.activity].slice(0, 40),
      };
    });
  }, []);

  const setAudits = useCallback((audits: Record<string, AuditResult>) => {
    setState((s) => ({
      ...s,
      audits,
      runs: s.runs.map((r, i) => (i === 0 ? { ...r, audits } : r)),
      activity: [{ id: `audit-${Date.now()}`, at: new Date().toISOString(), label: `Audited ${Object.keys(audits).length} leads`, tone: "done" as const }, ...s.activity].slice(0, 40),
    }));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      hydrated,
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
          const prev = s.meta[id] ?? { status: "New", demoUrl: "", demoBuilt: false, timeline: [{ at: new Date().toISOString(), status: "New" as const }] };
          return { ...s, meta: { ...s.meta, [id]: { ...prev, ...patch } } };
        }),
      markBuilt: (id) =>
        setState((s) => {
          const prev = s.meta[id] ?? { status: "New", demoUrl: "", demoBuilt: false, timeline: [{ at: new Date().toISOString(), status: "New" as const }] };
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
      resetDemo: () => setState(seedState()),
      resumeRun: (id) =>
        setState((s) => {
          const run = s.runs.find((r) => r.id === id);
          if (!run) return s;
          return { ...s, leads: run.leads, audits: run.audits, niche: run.niche, city: run.city, selectedId: null };
        }),
      startNewRun: () =>
        setState((s) => ({
          ...s,
          leads: [],
          audits: {},
          selectedId: null,
          selectedStyles: {},
          selectedArchetypes: {},
        })),
    }),
    [state, hydrated, setLeads, setAudits],
  );

  return <PipelineContext.Provider value={value}>{children}</PipelineContext.Provider>;
}

export function usePipeline() {
  const ctx = useContext(PipelineContext);
  if (!ctx) throw new Error("usePipeline must be used inside PipelineProvider");
  return ctx;
}
