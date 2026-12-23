import { defaultCurrencyForLanguage, normalizeOfferCurrency, type OfferCurrency } from "./currency";

export const SESSION_KEY = "slingif:demo-session";
export const ONBOARDING_KEY = "slingif:onboarding";
export const PREFS_KEY = "slingif:prefs";
export const RUN_KEY = "slingif:run";
const ACTIVE_USER_KEY = "slingif:active-user";

let signingOutToHome = false;

export function markSignOutToHome() {
  signingOutToHome = true;
}

export function isSigningOutToHome() {
  return signingOutToHome;
}

export async function signOutToHome(signOut: (options: { redirectUrl: string }) => Promise<void>) {
  markSignOutToHome();
  try {
    await signOut({ redirectUrl: "/" });
  } finally {
    if (typeof window !== "undefined" && window.location.pathname !== "/") {
      window.location.replace("/");
    }
  }
}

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
  offerCurrency: OfferCurrency;
  language: "hinglish" | "english";
  dailyLimit: number;
  platform: string;
  onboardingDone: boolean;
  applyOnboardingTarget?: boolean;
};

export const DEFAULT_PREFS: Prefs = {
  niches: ["Dentist"],
  city: "Bandra, Mumbai",
  count: 12,
  name: "",
  email: "",
  whatsapp: "",
  offerPrice: 0,
  offerCurrency: "USD",
  language: "hinglish",
  dailyLimit: 10,
  platform: "lovable",
  onboardingDone: false,
};

function activeUserId() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACTIVE_USER_KEY);
}

function scopedKey(base: string) {
  const userId = activeUserId();
  return userId ? `${base}:${userId}` : null;
}

/** Point local workspace data at the signed-in account. Pass null when signed out. */
export function bindAccountStorage(userId: string | null) {
  if (typeof window === "undefined") return;
  migrateStorage();
  if (!userId) {
    localStorage.removeItem(ACTIVE_USER_KEY);
    return;
  }
  localStorage.setItem(ACTIVE_USER_KEY, userId);
}

export function runStorageKey() {
  return scopedKey(RUN_KEY);
}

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
  const key = scopedKey(SESSION_KEY);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as DemoSession) : null;
  } catch {
    return null;
  }
}

/** TODO(real-auth): replace this local demo flag with a real session. This is not secure. */
export function writeSession(session: DemoSession) {
  migrateStorage();
  const key = scopedKey(SESSION_KEY);
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(session));
}

export function clearSession() {
  migrateStorage();
  const key = scopedKey(SESSION_KEY);
  if (!key) return;
  localStorage.removeItem(key);
}

export function readPrefs(): Prefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  migrateStorage();
  const key = scopedKey(PREFS_KEY);
  if (!key) return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    const language = parsed.language === "english" ? "english" : DEFAULT_PREFS.language;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      language,
      offerPrice: typeof parsed.offerPrice === "number" && Number.isFinite(parsed.offerPrice) && parsed.offerPrice > 0 ? parsed.offerPrice : 0,
      offerCurrency: normalizeOfferCurrency(parsed.offerCurrency, language ?? defaultCurrencyForLanguage(language)),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writePrefs(prefs: Prefs, persist = true) {
  migrateStorage();
  const key = scopedKey(PREFS_KEY);
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(prefs));
  if (persist && typeof window !== "undefined") {
    void import("@/lib/workspace-sync").then((mod) => mod.queueWorkspaceSave({ prefs }));
  }
}
