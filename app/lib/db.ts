import { neon } from "@neondatabase/serverless";
import { currentUser } from "@clerk/nextjs/server";
import { normalizeOfferCurrency } from "@/lib/currency";
import { applyIncomingLeadsWithLimit, computeDedupeKey, isDemoLead } from "@/lib/leads-store";
import type { Prefs } from "@/lib/session";
import type {
  AuditResult,
  Lead,
  SavedLeadPatch,
  SavedLeadRecord,
  SavedLeadsUpsertStats,
  SavedRun,
} from "@/lib/types";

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

let ensuredScrapeRunsColumns = false;

export async function ensureScrapeRunsColumns() {
  if (ensuredScrapeRunsColumns || process.env.SKIP_RUNTIME_DDL === "true") return;
  const db = sql();
  await db`ALTER TABLE scrape_runs ADD COLUMN IF NOT EXISTS mode text NOT NULL DEFAULT 'live'`;
  await db`ALTER TABLE scrape_runs ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT ''`;
  await db`ALTER TABLE scrape_runs ADD COLUMN IF NOT EXISTS plan_at_time text NOT NULL DEFAULT 'free'`;
  ensuredScrapeRunsColumns = true;
}

export async function ensureScrapeRunsModeColumn() {
  await ensureScrapeRunsColumns();
}

let ensuredSavedLeadsTable = false;

export async function ensureSavedLeadsTable() {
  if (ensuredSavedLeadsTable || process.env.SKIP_RUNTIME_DDL === "true") return;
  const db = sql();
  await db`
    CREATE TABLE IF NOT EXISTS saved_leads (
      clerk_user_id text NOT NULL REFERENCES accounts(clerk_user_id) ON DELETE CASCADE,
      id text NOT NULL,
      dedupe_key text NOT NULL,
      place_id text,
      first_run_id text,
      last_run_id text,
      run_ids text[] NOT NULL DEFAULT '{}',
      niche text NOT NULL DEFAULT '',
      city text NOT NULL DEFAULT '',
      country text NOT NULL DEFAULT '',
      name text NOT NULL DEFAULT '',
      source text NOT NULL DEFAULT 'live',
      archived boolean NOT NULL DEFAULT false,
      selected boolean NOT NULL DEFAULT false,
      rank_score integer,
      data jsonb NOT NULL DEFAULT '{}'::jsonb,
      audit jsonb,
      outreach_state jsonb,
      build_state jsonb,
      first_seen_at timestamptz NOT NULL DEFAULT now(),
      last_seen_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (clerk_user_id, id),
      UNIQUE (clerk_user_id, dedupe_key)
    )
  `;
  await db`CREATE INDEX IF NOT EXISTS saved_leads_user_last_seen_idx ON saved_leads (clerk_user_id, last_seen_at DESC)`;
  await db`CREATE INDEX IF NOT EXISTS saved_leads_user_archived_idx ON saved_leads (clerk_user_id, archived)`;
  await db`CREATE INDEX IF NOT EXISTS saved_leads_user_last_run_idx ON saved_leads (clerk_user_id, last_run_id)`;
  ensuredSavedLeadsTable = true;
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
  opts?: { country?: string; planAtTime?: string },
) {
  await ensureScrapeRunsColumns();
  const db = sql();
  const id = `run-${crypto.randomUUID()}`;
  const country = (opts?.country ?? "").slice(0, 80);
  const planAtTime = (opts?.planAtTime ?? "free").slice(0, 32);
  await db`
    INSERT INTO scrape_runs (id, clerk_user_id, niche, city, country, plan_at_time, lead_count, leads, mode)
    VALUES (${id}, ${clerkUserId}, ${niche}, ${city}, ${country}, ${planAtTime}, ${leads.length}, ${JSON.stringify(leads)}::jsonb, ${mode})
  `;
}

export async function reserveLiveScrapeRun(
  clerkUserId: string,
  niche: string,
  city: string,
  maxPerMonth: number,
  opts?: { country?: string; planAtTime?: string },
): Promise<string | null> {
  const limit = Number.isFinite(maxPerMonth) ? Math.max(0, Math.trunc(maxPerMonth)) : 0;
  if (limit <= 0) return null;
  await ensureScrapeRunsColumns();
  const db = sql();
  const id = `run-${crypto.randomUUID()}`;
  const country = (opts?.country ?? "").slice(0, 80);
  const planAtTime = (opts?.planAtTime ?? "free").slice(0, 32);
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);
  const [, inserted] = await db.transaction([
    db`SELECT pg_advisory_xact_lock(hashtext(${`scrape:${clerkUserId}`}))`,
    db`
      INSERT INTO scrape_runs (id, clerk_user_id, niche, city, country, plan_at_time, lead_count, leads, mode)
      SELECT ${id}, ${clerkUserId}, ${niche}, ${city}, ${country}, ${planAtTime}, 0, '[]'::jsonb, 'live-pending'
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

export async function finalizeScrapeRun(
  id: string,
  leadCount: number,
  leads?: Lead[],
  opts?: { country?: string; planAtTime?: string },
) {
  await ensureScrapeRunsColumns();
  const db = sql();
  const safeCount = Number.isFinite(leadCount) ? Math.max(0, Math.trunc(leadCount)) : 0;
  const hasCountry = typeof opts?.country === "string";
  const hasPlan = typeof opts?.planAtTime === "string";
  const country = (opts?.country ?? "").slice(0, 80);
  const planAtTime = (opts?.planAtTime ?? "free").slice(0, 32);
  if (leads !== undefined) {
    await db`
      UPDATE scrape_runs
      SET lead_count = ${safeCount},
          leads = ${JSON.stringify(leads)}::jsonb,
          country = CASE WHEN ${hasCountry} THEN ${country} ELSE country END,
          plan_at_time = CASE WHEN ${hasPlan} THEN ${planAtTime} ELSE plan_at_time END,
          mode = 'live'
      WHERE id = ${id} AND mode = 'live-pending'
    `;
    return;
  }
  await db`
    UPDATE scrape_runs
    SET lead_count = ${safeCount},
        country = CASE WHEN ${hasCountry} THEN ${country} ELSE country END,
        plan_at_time = CASE WHEN ${hasPlan} THEN ${planAtTime} ELSE plan_at_time END,
        mode = 'live'
    WHERE id = ${id} AND mode = 'live-pending'
  `;
}

export async function releaseScrapeRun(id: string) {
  await ensureScrapeRunsColumns();
  const db = sql();
  await db`
    DELETE FROM scrape_runs
    WHERE id = ${id} AND mode = 'live-pending'
  `;
}

type SavedLeadRow = {
  id: string;
  dedupe_key: string;
  place_id: string | null;
  first_run_id: string | null;
  last_run_id: string | null;
  run_ids: string[] | null;
  niche: string;
  city: string;
  country: string;
  name: string;
  source: string;
  archived: boolean;
  selected: boolean;
  rank_score: number | null;
  data: Lead | null;
  audit: AuditResult | null;
  outreach_state: Record<string, unknown> | null;
  build_state: Record<string, unknown> | null;
  first_seen_at: string | Date;
  last_seen_at: string | Date;
  updated_at: string | Date;
};

function toIsoString(value: string | Date | null | undefined): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value.trim()) return value;
  return new Date(0).toISOString();
}

function savedLeadFromRow(row: SavedLeadRow): SavedLeadRecord {
  const firstSeenAt = toIsoString(row.first_seen_at);
  const lastSeenAt = toIsoString(row.last_seen_at);
  const updatedAt = toIsoString(row.updated_at);
  const source: "live" | "demo" = row.source === "demo" ? "demo" : "live";
  const rawData = row.data && typeof row.data === "object" ? row.data : ({} as Lead);
  const lead: Lead = {
    ...rawData,
    id: row.id,
    name: rawData.name || row.name,
    category: rawData.category || row.niche,
    address: rawData.address || "",
    city: rawData.city || row.city,
    country: row.country || rawData.country || undefined,
    lat: typeof rawData.lat === "number" ? rawData.lat : 0,
    lng: typeof rawData.lng === "number" ? rawData.lng : 0,
    placeId: row.place_id ?? rawData.placeId ?? undefined,
    dedupeKey: row.dedupe_key,
    firstRunId: row.first_run_id ?? rawData.firstRunId ?? undefined,
    lastRunId: row.last_run_id ?? rawData.lastRunId ?? undefined,
    runIds: Array.isArray(row.run_ids) ? row.run_ids : (rawData.runIds ?? []),
    source,
    firstSeenAt,
    lastSeenAt,
    archived: Boolean(row.archived),
  };

  return {
    id: row.id,
    dedupeKey: row.dedupe_key,
    placeId: row.place_id ?? undefined,
    firstRunId: row.first_run_id ?? undefined,
    lastRunId: row.last_run_id ?? undefined,
    runIds: Array.isArray(row.run_ids) ? row.run_ids : [],
    niche: row.niche,
    city: row.city,
    country: row.country || undefined,
    name: row.name,
    source,
    archived: Boolean(row.archived),
    selected: Boolean(row.selected),
    rankScore: typeof row.rank_score === "number" ? row.rank_score : undefined,
    lead,
    audit: row.audit && typeof row.audit === "object" ? row.audit : undefined,
    outreachState: row.outreach_state && typeof row.outreach_state === "object" ? row.outreach_state : undefined,
    buildState: row.build_state && typeof row.build_state === "object" ? row.build_state : undefined,
    firstSeenAt,
    lastSeenAt,
    updatedAt,
  };
}

export async function listSavedLeads(clerkUserId: string): Promise<SavedLeadRecord[]> {
  await ensureSavedLeadsTable();
  const db = sql();
  const rows = await db`
    SELECT id, dedupe_key, place_id, first_run_id, last_run_id, run_ids,
           niche, city, country, name, source, archived, selected, rank_score,
           data, audit, outreach_state, build_state,
           first_seen_at, last_seen_at, updated_at
    FROM saved_leads
    WHERE clerk_user_id = ${clerkUserId}
    ORDER BY last_seen_at DESC
  `;
  return (rows as SavedLeadRow[]).map(savedLeadFromRow);
}

export async function countActiveSavedLeads(clerkUserId: string): Promise<number> {
  await ensureSavedLeadsTable();
  const db = sql();
  const rows = await db`
    SELECT COUNT(*)::int AS cnt
    FROM saved_leads
    WHERE clerk_user_id = ${clerkUserId}
      AND archived = false
      AND source = 'live'
  `;
  const row = rows[0] as { cnt?: number } | undefined;
  return typeof row?.cnt === "number" ? row.cnt : 0;
}

type ScrapeRunRow = {
  id: string;
  niche: string;
  city: string;
  country: string | null;
  plan_at_time: string | null;
  lead_count: number;
  mode: string;
  leads: unknown;
  created_at: string | Date;
};

export async function listSavedRuns(clerkUserId: string): Promise<SavedRun[]> {
  await ensureScrapeRunsColumns();
  const db = sql();
  const rows = await db`
    SELECT id, niche, city, country, plan_at_time, lead_count, mode, leads, created_at
    FROM scrape_runs
    WHERE clerk_user_id = ${clerkUserId}
      AND mode = 'live'
    ORDER BY created_at DESC
  `;
  return (rows as ScrapeRunRow[]).map((row) => {
    const rawLeads = Array.isArray(row.leads) ? row.leads : [];
    const leadIds = rawLeads
      .map((item) => (item && typeof item === "object" ? (item as { id?: unknown }).id : undefined))
      .filter((id): id is string => typeof id === "string" && id.trim().length > 0);
    return {
      id: row.id,
      niche: row.niche,
      city: row.city,
      country: row.country ? row.country : undefined,
      createdAt: toIsoString(row.created_at),
      leadCount: typeof row.lead_count === "number" ? row.lead_count : leadIds.length,
      leadIds,
      planAtTime: row.plan_at_time ? row.plan_at_time : undefined,
      mode: "live",
    };
  });
}

export async function upsertSavedLeadsForRun(
  clerkUserId: string,
  runId: string,
  niche: string,
  city: string,
  country: string,
  incomingLeads: Lead[],
  maxSavedLeads: number,
  nowIso: string = new Date().toISOString(),
): Promise<SavedLeadsUpsertStats> {
  await ensureSavedLeadsTable();
  const db = sql();
  const liveIncoming = incomingLeads.filter((l) => !isDemoLead(l));
  const existingRows = (await db`
    SELECT id, dedupe_key, place_id, first_run_id, last_run_id, run_ids,
           niche, city, country, name, source, archived, selected, rank_score,
           data, audit, outreach_state, build_state,
           first_seen_at, last_seen_at, updated_at
    FROM saved_leads
    WHERE clerk_user_id = ${clerkUserId}
  `) as SavedLeadRow[];

  const existingById: Record<string, Lead> = {};
  for (const row of existingRows) {
    const rec = savedLeadFromRow(row);
    existingById[rec.id] = rec.lead;
  }

  const { upsertedLeads, stats } = applyIncomingLeadsWithLimit(
    existingById,
    liveIncoming,
    runId,
    maxSavedLeads,
    nowIso,
  );

  if (upsertedLeads.length === 0) {
    return stats;
  }

  const queries = upsertedLeads.map((lead) => {
    const dedupeKey = lead.dedupeKey || computeDedupeKey(lead);
    const placeId = lead.placeId ?? null;
    const leadNiche = (lead.category || niche || "").slice(0, 120);
    const leadCity = (lead.city || city || "").slice(0, 120);
    const leadCountry = (lead.country || country || "").slice(0, 80);
    const leadName = (lead.name || "").slice(0, 240);
    const firstRunId = lead.firstRunId ?? runId;
    const lastRunId = lead.lastRunId ?? runId;
    const runIds = Array.isArray(lead.runIds) && lead.runIds.length > 0 ? lead.runIds : [runId];
    const firstSeenAt = lead.firstSeenAt ?? nowIso;
    const lastSeenAt = lead.lastSeenAt ?? nowIso;
    const payload = JSON.stringify({ ...lead, dedupeKey, source: "live" });

    // Preserve user-managed audit/outreach/build/selected/rank_score/archived on conflict.
    return db`
      INSERT INTO saved_leads (
        clerk_user_id, id, dedupe_key, place_id,
        first_run_id, last_run_id, run_ids,
        niche, city, country, name, source,
        archived, data, first_seen_at, last_seen_at, updated_at
      ) VALUES (
        ${clerkUserId}, ${lead.id}, ${dedupeKey}, ${placeId},
        ${firstRunId}, ${lastRunId}, ${runIds},
        ${leadNiche}, ${leadCity}, ${leadCountry}, ${leadName}, 'live',
        false, ${payload}::jsonb, ${firstSeenAt}::timestamptz, ${lastSeenAt}::timestamptz, now()
      )
      ON CONFLICT (clerk_user_id, id) DO UPDATE SET
        dedupe_key = EXCLUDED.dedupe_key,
        place_id = COALESCE(EXCLUDED.place_id, saved_leads.place_id),
        first_run_id = COALESCE(saved_leads.first_run_id, EXCLUDED.first_run_id),
        last_run_id = EXCLUDED.last_run_id,
        run_ids = (
          SELECT ARRAY(SELECT DISTINCT x FROM unnest(saved_leads.run_ids || EXCLUDED.run_ids) AS t(x))
        ),
        niche = CASE WHEN EXCLUDED.niche <> '' THEN EXCLUDED.niche ELSE saved_leads.niche END,
        city = CASE WHEN EXCLUDED.city <> '' THEN EXCLUDED.city ELSE saved_leads.city END,
        country = CASE WHEN EXCLUDED.country <> '' THEN EXCLUDED.country ELSE saved_leads.country END,
        name = CASE WHEN EXCLUDED.name <> '' THEN EXCLUDED.name ELSE saved_leads.name END,
        data = EXCLUDED.data,
        first_seen_at = LEAST(saved_leads.first_seen_at, EXCLUDED.first_seen_at),
        last_seen_at = GREATEST(saved_leads.last_seen_at, EXCLUDED.last_seen_at),
        updated_at = now()
    `;
  });

  await db.transaction(queries);
  return stats;
}

export async function patchSavedLead(
  clerkUserId: string,
  leadId: string,
  patch: SavedLeadPatch,
): Promise<SavedLeadRecord | null> {
  await ensureSavedLeadsTable();
  const db = sql();
  const hasArchived = typeof patch.archived === "boolean";
  const hasSelected = typeof patch.selected === "boolean";
  const hasAudit = patch.audit !== undefined;
  const hasRankScore = patch.rankScore !== undefined;
  const hasOutreachState = patch.outreachState !== undefined;
  const hasBuildState = patch.buildState !== undefined;

  if (!hasArchived && !hasSelected && !hasAudit && !hasRankScore && !hasOutreachState && !hasBuildState) {
    return null;
  }

  const archivedVal = hasArchived ? Boolean(patch.archived) : false;
  const selectedVal = hasSelected ? Boolean(patch.selected) : false;
  const auditJson = hasAudit && patch.audit !== null ? JSON.stringify(patch.audit) : null;
  const rankScoreVal = hasRankScore && typeof patch.rankScore === "number" && Number.isFinite(patch.rankScore)
    ? Math.trunc(patch.rankScore)
    : null;
  const outreachJson = hasOutreachState && patch.outreachState !== null ? JSON.stringify(patch.outreachState) : null;
  const buildJson = hasBuildState && patch.buildState !== null ? JSON.stringify(patch.buildState) : null;

  const rows = await db`
    UPDATE saved_leads
    SET
      archived = CASE WHEN ${hasArchived} THEN ${archivedVal} ELSE archived END,
      selected = CASE WHEN ${hasSelected} THEN ${selectedVal} ELSE selected END,
      audit = CASE WHEN ${hasAudit} THEN ${auditJson}::jsonb ELSE audit END,
      rank_score = CASE WHEN ${hasRankScore} THEN ${rankScoreVal} ELSE rank_score END,
      outreach_state = CASE WHEN ${hasOutreachState} THEN ${outreachJson}::jsonb ELSE outreach_state END,
      build_state = CASE WHEN ${hasBuildState} THEN ${buildJson}::jsonb ELSE build_state END,
      updated_at = now()
    WHERE clerk_user_id = ${clerkUserId} AND id = ${leadId}
    RETURNING id, dedupe_key, place_id, first_run_id, last_run_id, run_ids,
              niche, city, country, name, source, archived, selected, rank_score,
              data, audit, outreach_state, build_state,
              first_seen_at, last_seen_at, updated_at
  `;
  const row = rows[0] as SavedLeadRow | undefined;
  return row ? savedLeadFromRow(row) : null;
}

export async function syncSavedLeadPatches(
  clerkUserId: string,
  patches: Array<{ id: string } & SavedLeadPatch>,
): Promise<void> {
  if (patches.length === 0) return;
  await ensureSavedLeadsTable();
  const db = sql();
  const queries = [];
  for (const patch of patches) {
    const hasArchived = typeof patch.archived === "boolean";
    const hasSelected = typeof patch.selected === "boolean";
    const hasAudit = patch.audit !== undefined;
    const hasRankScore = patch.rankScore !== undefined;
    const hasOutreachState = patch.outreachState !== undefined;
    const hasBuildState = patch.buildState !== undefined;
    if (!hasArchived && !hasSelected && !hasAudit && !hasRankScore && !hasOutreachState && !hasBuildState) continue;

    const archivedVal = hasArchived ? Boolean(patch.archived) : false;
    const selectedVal = hasSelected ? Boolean(patch.selected) : false;
    const auditJson = hasAudit && patch.audit !== null ? JSON.stringify(patch.audit) : null;
    const rankScoreVal = hasRankScore && typeof patch.rankScore === "number" && Number.isFinite(patch.rankScore)
      ? Math.trunc(patch.rankScore)
      : null;
    const outreachJson = hasOutreachState && patch.outreachState !== null ? JSON.stringify(patch.outreachState) : null;
    const buildJson = hasBuildState && patch.buildState !== null ? JSON.stringify(patch.buildState) : null;

    queries.push(db`
      UPDATE saved_leads
      SET
        archived = CASE WHEN ${hasArchived} THEN ${archivedVal} ELSE archived END,
        selected = CASE WHEN ${hasSelected} THEN ${selectedVal} ELSE selected END,
        audit = CASE WHEN ${hasAudit} THEN ${auditJson}::jsonb ELSE audit END,
        rank_score = CASE WHEN ${hasRankScore} THEN ${rankScoreVal} ELSE rank_score END,
        outreach_state = CASE WHEN ${hasOutreachState} THEN ${outreachJson}::jsonb ELSE outreach_state END,
        build_state = CASE WHEN ${hasBuildState} THEN ${buildJson}::jsonb ELSE build_state END,
        updated_at = now()
      WHERE clerk_user_id = ${clerkUserId} AND id = ${patch.id}
    `);
  }
  if (queries.length > 0) {
    await db.transaction(queries);
  }
}

export async function deleteSavedLead(clerkUserId: string, leadId: string): Promise<boolean> {
  await ensureSavedLeadsTable();
  const db = sql();
  const rows = await db`
    DELETE FROM saved_leads
    WHERE clerk_user_id = ${clerkUserId} AND id = ${leadId}
    RETURNING id
  `;
  return rows.length > 0;
}
