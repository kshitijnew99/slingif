import { neon } from "@neondatabase/serverless";
import { currentUser } from "@clerk/nextjs/server";
import type { Prefs } from "@/lib/session";
import type { Lead } from "@/lib/types";

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database is not configured");
  return neon(url);
}

export async function ensureAccount(clerkUserId: string) {
  const db = sql();
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses[0]?.emailAddress ?? null;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.username || null;
  await db`
    INSERT INTO accounts (clerk_user_id, email, name, updated_at)
    VALUES (${clerkUserId}, ${email}, ${name}, now())
    ON CONFLICT (clerk_user_id) DO UPDATE
    SET email = COALESCE(EXCLUDED.email, accounts.email),
        name = COALESCE(EXCLUDED.name, accounts.name),
        updated_at = now()
  `;
}

type PrefsRow = {
  niches: string[] | null;
  city: string;
  count: number;
  name: string;
  email: string;
  whatsapp: string;
  offer_price: number;
  language: string;
  daily_limit: number;
  platform: string;
  onboarding_done: boolean;
  apply_onboarding_target: boolean;
};

export function prefsFromRow(row: PrefsRow): Prefs {
  return {
    niches: row.niches ?? [],
    city: row.city,
    count: row.count,
    name: row.name,
    email: row.email,
    whatsapp: row.whatsapp,
    offerPrice: row.offer_price,
    language: row.language === "english" ? "english" : "hinglish",
    dailyLimit: row.daily_limit,
    platform: row.platform,
    onboardingDone: row.onboarding_done,
    applyOnboardingTarget: row.apply_onboarding_target,
  };
}

export async function readPrefsForUser(clerkUserId: string) {
  const db = sql();
  const rows = await db`SELECT niches, city, count, name, email, whatsapp, offer_price, language, daily_limit, platform, onboarding_done, apply_onboarding_target FROM account_prefs WHERE clerk_user_id = ${clerkUserId}`;
  const row = rows[0] as PrefsRow | undefined;
  return row ? prefsFromRow(row) : null;
}

export async function writePrefsForUser(clerkUserId: string, prefs: Prefs) {
  const db = sql();
  await db`
    INSERT INTO account_prefs (
      clerk_user_id, niches, city, count, name, email, whatsapp, offer_price, language, daily_limit, platform, onboarding_done, apply_onboarding_target, updated_at
    ) VALUES (
      ${clerkUserId}, ${prefs.niches}, ${prefs.city}, ${prefs.count}, ${prefs.name}, ${prefs.email}, ${prefs.whatsapp}, ${prefs.offerPrice}, ${prefs.language}, ${prefs.dailyLimit}, ${prefs.platform}, ${prefs.onboardingDone}, ${Boolean(prefs.applyOnboardingTarget)}, now()
    )
    ON CONFLICT (clerk_user_id) DO UPDATE SET
      niches = EXCLUDED.niches,
      city = EXCLUDED.city,
      count = EXCLUDED.count,
      name = EXCLUDED.name,
      email = EXCLUDED.email,
      whatsapp = EXCLUDED.whatsapp,
      offer_price = EXCLUDED.offer_price,
      language = EXCLUDED.language,
      daily_limit = EXCLUDED.daily_limit,
      platform = EXCLUDED.platform,
      onboarding_done = EXCLUDED.onboarding_done,
      apply_onboarding_target = EXCLUDED.apply_onboarding_target,
      updated_at = now()
  `;
}

export async function readStateForUser(clerkUserId: string) {
  const db = sql();
  const rows = await db`SELECT state FROM workspace_state WHERE clerk_user_id = ${clerkUserId}`;
  const row = rows[0] as { state: unknown } | undefined;
  return row?.state ?? null;
}

export async function writeStateForUser(clerkUserId: string, state: unknown) {
  const db = sql();
  const payload = JSON.stringify(state);
  await db`
    INSERT INTO workspace_state (clerk_user_id, state, updated_at)
    VALUES (${clerkUserId}, ${payload}::jsonb, now())
    ON CONFLICT (clerk_user_id) DO UPDATE SET state = EXCLUDED.state, updated_at = now()
  `;
}

export async function recordScrapeRun(clerkUserId: string, niche: string, city: string, leads: Lead[]) {
  const db = sql();
  const id = `run-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await db`
    INSERT INTO scrape_runs (id, clerk_user_id, niche, city, lead_count, leads)
    VALUES (${id}, ${clerkUserId}, ${niche}, ${city}, ${leads.length}, ${JSON.stringify(leads)}::jsonb)
  `;
}
