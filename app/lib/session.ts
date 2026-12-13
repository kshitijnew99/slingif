export const SESSION_KEY = "slingif:demo-session";
export const ONBOARDING_KEY = "slingif:onboarding";
export const PREFS_KEY = "slingif:prefs";
export const RUN_KEY = "slingif:run";

const LEGACY_KEYS: Record<string, string> = {
  "ltl-demo-session": SESSION_KEY,
  "ltl-onboarding": ONBOARDING_KEY,
  "ltl-prefs": PREFS_KEY,
  "ltl-run": RUN_KEY,
};

export type DemoSession = {
  email: string;
  name?: string;
  signedInAt: string;
};

export type Prefs = {
  niches: string[];
  city: string;
  count: number;
  name: string;
  email: string;
  whatsapp: string;
  offerPrice: number;
  language: "hinglish" | "english";
  dailyLimit: number;
  platform: string;
  onboardingDone: boolean;
};

export const DEFAULT_PREFS: Prefs = {
  niches: ["Dentist"],
  city: "Bandra, Mumbai",
  count: 12,
  name: "",
  email: "",
  whatsapp: "",
  offerPrice: 15000,
  language: "hinglish",
  dailyLimit: 10,
  platform: "lovable",
  onboardingDone: false,
};

/** Copy saved run state from the previous storage keys, then remove the old keys. */
export function migrateStorage() {
  if (typeof window === "undefined") return;
  try {
    for (const [from, to] of Object.entries(LEGACY_KEYS)) {
      const legacy = localStorage.getItem(from);
      if (legacy === null) continue;
      if (localStorage.getItem(to) === null) localStorage.setItem(to, legacy);
      localStorage.removeItem(from);
    }
  } catch {
    // Storage can be unavailable; reads then fall back to defaults.
  }
}

export function readSession(): DemoSession | null {
  if (typeof window === "undefined") return null;
  migrateStorage();
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as DemoSession) : null;
  } catch {
    return null;
  }
}

/** TODO(real-auth): replace this local demo flag with a real session. This is not secure. */
export function writeSession(session: DemoSession) {
  migrateStorage();
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  migrateStorage();
  localStorage.removeItem(SESSION_KEY);
}

export function readPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  migrateStorage();
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writePrefs(prefs: Prefs) {
  migrateStorage();
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}
