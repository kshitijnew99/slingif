import { readPrefs, runStorageKey, writePrefs, type Prefs } from "@/lib/session";
import type { SavedLeadRecord, SavedRun } from "@/lib/types";

export type WorkspaceSaveResult = {
  ok: boolean;
  status: number;
  error?: string;
  code?: string;
};

export type LoadedWorkspace = {
  prefs: Prefs | null;
  state: unknown | null;
  savedLeads: SavedLeadRecord[];
  savedRuns: SavedRun[];
};

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let pending: { prefs?: Prefs; state?: unknown } = {};
let pendingCallbacks: Array<(result: WorkspaceSaveResult) => void> = [];
let saveListener: ((result: WorkspaceSaveResult) => void) | null = null;
let lastLoaded: LoadedWorkspace | null = null;

export function getLoadedWorkspace(): LoadedWorkspace | null {
  return lastLoaded;
}

export function clearLoadedWorkspace() {
  lastLoaded = null;
}

export function setWorkspaceSaveListener(listener: ((result: WorkspaceSaveResult) => void) | null) {
  saveListener = listener;
}

export async function saveWorkspace(patch: {
  prefs?: Prefs;
  state?: unknown;
}): Promise<WorkspaceSaveResult> {
  try {
    const res = await fetch("/api/workspace", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      return { ok: true, status: res.status };
    }
    let error = `Could not save workspace changes (${res.status}).`;
    let code: string | undefined;
    try {
      const json = (await res.json()) as { error?: unknown; code?: unknown };
      if (typeof json.error === "string" && json.error.trim()) error = json.error;
      if (typeof json.code === "string" && json.code.trim()) code = json.code;
    } catch {
      // Non-JSON error body — keep fallback message.
    }
    return { ok: false, status: res.status, error, code };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Could not reach the server to save your changes.",
    };
  }
}

export async function loadWorkspace(): Promise<LoadedWorkspace | null> {
  const response = await fetch("/api/workspace", { cache: "no-store" });
  if (!response.ok) return null;
  const raw = (await response.json()) as Partial<LoadedWorkspace>;
  const data: LoadedWorkspace = {
    prefs: raw.prefs ?? null,
    state: raw.state ?? null,
    savedLeads: Array.isArray(raw.savedLeads) ? raw.savedLeads : [],
    savedRuns: Array.isArray(raw.savedRuns) ? raw.savedRuns : [],
  };
  lastLoaded = data;

  if (data.prefs) writePrefs(data.prefs, false);
  const key = runStorageKey();
  if (data.state && key) {
    try {
      localStorage.setItem(key, JSON.stringify(data.state));
    } catch {
      // Ignore quota errors; server state remains in memory.
    }
  }

  if (!data.prefs && !data.state && data.savedLeads.length === 0 && data.savedRuns.length === 0) {
    const prefs = readPrefs();
    const rawLocal = key ? localStorage.getItem(key) : null;
    let state: unknown = undefined;
    if (rawLocal) {
      try {
        state = JSON.parse(rawLocal);
      } catch {
        state = undefined;
      }
    }
    if (prefs.onboardingDone || state) {
      await saveWorkspace({ prefs, state });
    }
  }

  return data;
}

export function queueWorkspaceSave(
  patch: { prefs?: Prefs; state?: unknown },
  onResult?: (result: WorkspaceSaveResult) => void,
) {
  pending = { ...pending, ...patch };
  if (onResult) pendingCallbacks.push(onResult);
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const body = pending;
    const callbacks = pendingCallbacks;
    pending = {};
    pendingCallbacks = [];
    saveTimer = null;
    void saveWorkspace(body).then((result) => {
      saveListener?.(result);
      for (const cb of callbacks) cb(result);
    });
  }, 400);
}
