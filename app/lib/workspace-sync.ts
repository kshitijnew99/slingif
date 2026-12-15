import { readPrefs, runStorageKey, writePrefs, type Prefs } from "@/lib/session";

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let pending: { prefs?: Prefs; state?: unknown } = {};

export async function loadWorkspace() {
  const response = await fetch("/api/workspace", { cache: "no-store" });
  if (!response.ok) return;
  const data = (await response.json()) as { prefs: Prefs | null; state: unknown };
  if (data.prefs) writePrefs(data.prefs, false);
  const key = runStorageKey();
  if (data.state && key) localStorage.setItem(key, JSON.stringify(data.state));
  if (!data.prefs && !data.state) {
    const prefs = readPrefs();
    const raw = key ? localStorage.getItem(key) : null;
    const state = raw ? JSON.parse(raw) : undefined;
    if (prefs.onboardingDone || state) {
      await fetch("/api/workspace", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prefs, state }),
      });
    }
  }
}

export function queueWorkspaceSave(patch: { prefs?: Prefs; state?: unknown }) {
  pending = { ...pending, ...patch };
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const body = pending;
    pending = {};
    saveTimer = null;
    void fetch("/api/workspace", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  }, 400);
}
