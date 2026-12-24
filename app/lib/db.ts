import { neon } from "@neondatabase/serverless";
import { currentUser } from "@clerk/nextjs/server";
import { normalizeOfferCurrency } from "@/lib/currency";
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
  const existing = await db`SELECT 1 FROM accounts WHERE clerk_user_id = ${clerkUserId} LIMIT 1`;
  if (existing.length > 0) return;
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

let ensuredScrapeModeColumn = false;

export async function ensureScrapeRunsModeColumn() {
  if (ensuredScrapeModeColumn || process.env.SKIP_RUNTIME_DDL === "true") return;
  const db = sql();
  await db`ALTER TABLE scrape_runs ADD COLUMN IF NOT EXISTS mode text NOT NULL DEFAULT 'live'`;
  ensuredScrapeModeColumn = true;
}

let ensuredCurrencyColumn = false;

async function ensureOfferCurrencyColumn() {
  if (ensuredCurrencyColumn || process.env.SKIP_RUNTIME_DDL === "true") return;
  const db = sql();
  await db`ALTER TABLE account_prefs ADD COLUMN IF NOT EXISTS offer_currency text NOT NULL DEFAULT 'USD'`;
  ensuredCurrencyColumn = true;
}

type PrefsRow = {
  niches: string[] | null;
  city: string;
  count: number;
  name: string;
  email: string;
  whatsapp: string;
  offer_price: number;
  offer_currency?: string | null;
  language: string;
  daily_limit: number;
  platform: string;
  onboarding_done: boolean;
  apply_onboarding_target: boolean;
};

export function prefsFromRow(row: PrefsRow): Prefs {
  const language = row.language === "english" ? "english" : "hinglish";
  return {
    niches: row.niches ?? [],
    city: row.city,
    count: row.count,
    name: row.name,
    email: row.email,
    whatsapp: row.whatsapp,
    offerPrice: typeof row.offer_price === "number" && row.offer_price > 0 ? row.offer_price : 0,
    offerCurrency: normalizeOfferCurrency(row.offer_currency, language),
    language,
    dailyLimit: row.daily_limit,
    platform: row.platform,
    onboardingDone: row.onboarding_done,
    applyOnboardingTarget: row.apply_onboarding_target,
  };
}

export async function readPrefsForUser(clerkUserId: string) {
  await ensureOfferCurrencyColumn();
  const db = sql();
  const rows = await db`SELECT niches, city, count, name, email, whatsapp, offer_price, offer_currency, language, daily_limit, platform, onboarding_done, apply_onboarding_target FROM account_prefs WHERE clerk_user_id = ${clerkUserId}`;
  const row = rows[0] as PrefsRow | undefined;
  return row ? prefsFromRow(row) : null;
}

export async function writePrefsForUser(clerkUserId: string, prefs: Prefs) {
  await ensureOfferCurrencyColumn();
  const db = sql();
  await db`
    INSERT INTO account_prefs (
      clerk_user_id, niches, city, count, name, email, whatsapp, offer_price, offer_currency, language, daily_limit, platform, onboarding_done, apply_onboarding_target, updated_at
    ) VALUES (
      ${clerkUserId}, ${prefs.niches}, ${prefs.city}, ${prefs.count}, ${prefs.name}, ${prefs.email}, ${prefs.whatsapp}, ${prefs.offerPrice}, ${prefs.offerCurrency}, ${prefs.language}, ${prefs.dailyLimit}, ${prefs.platform}, ${prefs.onboardingDone}, ${Boolean(prefs.applyOnboardingTarget)}, now()
    )
    ON CONFLICT (clerk_user_id) DO UPDATE SET
      niches = EXCLUDED.niches,
      city = EXCLUDED.city,
      count = EXCLUDED.count,
      name = EXCLUDED.name,
      email = EXCLUDED.email,
      whatsapp = EXCLUDED.whatsapp,
      offer_price = EXCLUDED.offer_price,
      offer_currency = EXCLUDED.offer_currency,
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

export async function recordScrapeRun(
  clerkUserId: string,
  niche: string,
  city: string,
  leads: Lead[],
  mode: "live" | "demo" = "live",
) {
  await ensureScrapeRunsModeColumn();
  const db = sql();
  const id = `run-${crypto.randomUUID()}`;
  await db`
    INSERT INTO scrape_runs (id, clerk_user_id, niche, city, lead_count, leads, mode)
    VALUES (${id}, ${clerkUserId}, ${niche}, ${city}, ${leads.length}, ${JSON.stringify(leads)}::jsonb, ${mode})
  `;
}

export async function reserveLiveScrapeRun(
  clerkUserId: string,
  niche: string,
  city: string,
  maxPerMonth: number,
): Promise<string | null> {
  const limit = Number.isFinite(maxPerMonth) ? Math.max(0, Math.trunc(maxPerMonth)) : 0;
  if (limit <= 0) return null;
  await ensureScrapeRunsModeColumn();
  const db = sql();
  const id = `run-${crypto.randomUUID()}`;
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);
  const [, inserted] = await db.transaction([
    db`SELECT pg_advisory_xact_lock(hashtext(${`scrape:${clerkUserId}`}))`,
    db`
      INSERT INTO scrape_runs (id, clerk_user_id, niche, city, lead_count, leads, mode)
      SELECT ${id}, ${clerkUserId}, ${niche}, ${city}, 0, '[]'::jsonb, 'live-pending'
      WHERE (
        SELECT COUNT(*)::int
        FROM scrape_runs
        WHERE clerk_user_id = ${clerkUserId}
          AND created_at >= ${startOfMonth.toISOString()}
          AND mode IN ('live', 'live-pending')
      ) < ${limit}
      RETURNING id
    `,
  ]);
  const row = (inserted as Array<{ id: string }>)[0];
  return row?.id ?? null;
}

export async function finalizeScrapeRun(id: string, leadCount: number, leads?: Lead[]) {
  await ensureScrapeRunsModeColumn();
  const db = sql();
  const safeCount = Number.isFinite(leadCount) ? Math.max(0, Math.trunc(leadCount)) : 0;
  if (leads !== undefined) {
    await db`
      UPDATE scrape_runs
      SET lead_count = ${safeCount}, leads = ${JSON.stringify(leads)}::jsonb, mode = 'live'
      WHERE id = ${id} AND mode = 'live-pending'
    `;
    return;
  }
  await db`
    UPDATE scrape_runs
    SET lead_count = ${safeCount}, mode = 'live'
    WHERE id = ${id} AND mode = 'live-pending'
  `;
}

export async function releaseScrapeRun(id: string) {
  await ensureScrapeRunsModeColumn();
  const db = sql();
  await db`
    DELETE FROM scrape_runs
    WHERE id = ${id} AND mode = 'live-pending'
  `;
}
