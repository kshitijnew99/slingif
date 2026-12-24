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

function clearActiveAccountStorage() {
  if (typeof window === "undefined") return;
  try {
    const userId = localStorage.getItem(ACTIVE_USER_KEY);
    if (userId) {
      localStorage.removeItem(`${PREFS_KEY}:${userId}`);
      localStorage.removeItem(`${RUN_KEY}:${userId}`);
      localStorage.removeItem(`${SESSION_KEY}:${userId}`);
      localStorage.removeItem(`${ONBOARDING_KEY}:${userId}`);
    }
    localStorage.removeItem(ACTIVE_USER_KEY);
    for (const key of [SESSION_KEY, ONBOARDING_KEY, PREFS_KEY, RUN_KEY, ...Object.keys(LEGACY_KEYS)]) {
      localStorage.removeItem(key);
    }
  } catch {
    // Storage can be unavailable during sign-out.
  }
}

export async function signOutToHome(signOut: (options: { redirectUrl: string }) => Promise<void>) {
  markSignOutToHome();
  clearActiveAccountStorage();
  try {
    await signOut({ redirectUrl: "/" });
  } finally {
    clearActiveAccountStorage();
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
    clearActiveAccountStorage();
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
