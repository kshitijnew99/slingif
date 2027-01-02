import { neon } from "@neondatabase/serverless";
import { databaseConfigured, ensureAccount } from "./db";
import {
  buildDemoSlug,
  sanitizeCustomCopy,
  sanitizeLeadSnapshot,
  type DemoCustomCopy,
  type PublishedDemoRecord,
} from "./demoTypes";
import type { Lead } from "./types";

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database is not configured");
  return neon(url);
}

let ensuredDemoTables = false;

export async function ensureDemoTables() {
  if (ensuredDemoTables || process.env.SKIP_RUNTIME_DDL === "true") return;
  const db = sql();
  await db`
    CREATE TABLE IF NOT EXISTS published_demos (
      slug text PRIMARY KEY,
      clerk_user_id text NOT NULL REFERENCES accounts(clerk_user_id) ON DELETE CASCADE,
      lead_id text NOT NULL,
      title text NOT NULL,
      niche text NOT NULL DEFAULT '',
      city text NOT NULL DEFAULT '',
      style_id text NOT NULL,
      archetype_id text NOT NULL,
      custom_copy jsonb,
      custom_html text,
      lead_snapshot jsonb NOT NULL,
      watermarked boolean NOT NULL DEFAULT true,
      published boolean NOT NULL DEFAULT true,
      view_count integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await db`ALTER TABLE published_demos ADD COLUMN IF NOT EXISTS custom_html text`;
  await db`CREATE INDEX IF NOT EXISTS published_demos_user_published_idx ON published_demos (clerk_user_id, published)`;
  await db`CREATE INDEX IF NOT EXISTS published_demos_user_lead_idx ON published_demos (clerk_user_id, lead_id)`;
  await db`
    CREATE TABLE IF NOT EXISTS ai_copy_usage (
      clerk_user_id text NOT NULL REFERENCES accounts(clerk_user_id) ON DELETE CASCADE,
      period_ym text NOT NULL,
      count integer NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (clerk_user_id, period_ym)
    )
  `;
  ensuredDemoTables = true;
}

type DemoRow = {
  slug: string;
  clerk_user_id: string;
  lead_id: string;
  title: string;
  niche: string;
  city: string;
  style_id: string;
  archetype_id: string;
  custom_copy: unknown;
  custom_html?: string | null;
  lead_snapshot: unknown;
  watermarked: boolean;
  published: boolean;
  view_count: number;
  created_at: string | Date;
  updated_at: string | Date;
};

function rowToRecord(row: DemoRow): PublishedDemoRecord | null {
  const leadSnapshot = sanitizeLeadSnapshot(row.lead_snapshot);
  if (!leadSnapshot) return null;
  return {
    slug: row.slug,
    clerkUserId: row.clerk_user_id,
    leadId: row.lead_id,
    title: row.title,
    niche: row.niche,
    city: row.city,
    styleId: row.style_id,
    archetypeId: row.archetype_id,
    customCopy: sanitizeCustomCopy(row.custom_copy),
    customHtml: typeof row.custom_html === "string" && row.custom_html.trim() ? row.custom_html : null,
    leadSnapshot,
    watermarked: Boolean(row.watermarked),
    published: Boolean(row.published),
    viewCount: Number(row.view_count ?? 0),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function currentPeriodYm(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function listPublishedDemosForUser(clerkUserId: string): Promise<PublishedDemoRecord[]> {
  if (!databaseConfigured()) return [];
  await ensureDemoTables();
  const db = sql();
  const rows = (await db`
    SELECT slug, clerk_user_id, lead_id, title, niche, city, style_id, archetype_id,
           custom_copy, lead_snapshot, watermarked, published, view_count, created_at, updated_at
    FROM published_demos
    WHERE clerk_user_id = ${clerkUserId} AND published = true
    ORDER BY updated_at DESC
  `) as DemoRow[];
  return rows.map(rowToRecord).filter((x): x is PublishedDemoRecord => x !== null);
}

export async function countPublishedDemosForUser(clerkUserId: string): Promise<number> {
  if (!databaseConfigured()) return 0;
  await ensureDemoTables();
  const db = sql();
  const rows = (await db`
    SELECT COUNT(*)::int AS cnt
    FROM published_demos
    WHERE clerk_user_id = ${clerkUserId} AND published = true
  `) as Array<{ cnt: number }>;
  return Number(rows[0]?.cnt ?? 0);
}

export async function getPublishedDemoBySlug(slug: string): Promise<PublishedDemoRecord | null> {
  if (!databaseConfigured()) return null;
  await ensureDemoTables();
  const db = sql();
  const rows = (await db`
    SELECT slug, clerk_user_id, lead_id, title, niche, city, style_id, archetype_id,
           custom_copy, custom_html, lead_snapshot, watermarked, published, view_count, created_at, updated_at
    FROM published_demos
    WHERE slug = ${slug} AND published = true
    LIMIT 1
  `) as DemoRow[];
  return rows[0] ? rowToRecord(rows[0]) : null;
}

export async function incrementDemoViewCount(slug: string): Promise<void> {
  if (!databaseConfigured()) return;
  try {
    const db = sql();
    await db`UPDATE published_demos SET view_count = view_count + 1 WHERE slug = ${slug} AND published = true`;
  } catch {
    // Non-critical analytics counter; never fail rendering a public demo.
  }
}

export async function upsertPublishedDemo(input: {
  clerkUserId: string;
  lead: Lead;
  styleId: string;
  archetypeId: string;
  customCopy: DemoCustomCopy | null;
  customHtml?: string | null;
  watermarked: boolean;
  maxPublishedDemos: number;
}): Promise<
  | { ok: true; record: PublishedDemoRecord; publishedCount: number; updatedExisting: boolean }
  | { ok: false; code: "demo_limit_reached"; publishedCount: number; maxPublishedDemos: number }
> {
  await ensureAccount(input.clerkUserId);
  await ensureDemoTables();
  const db = sql();

  // Reuse existing published slug for the same lead so re-publishing never consumes an extra slot.
  const existingRows = (await db`
    SELECT slug
    FROM published_demos
    WHERE clerk_user_id = ${input.clerkUserId} AND lead_id = ${input.lead.id} AND published = true
    ORDER BY updated_at DESC
    LIMIT 1
  `) as Array<{ slug: string }>;

  const existingSlug = existingRows[0]?.slug ?? null;
  const currentCount = await countPublishedDemosForUser(input.clerkUserId);

  if (!existingSlug && currentCount >= input.maxPublishedDemos) {
    return {
      ok: false,
      code: "demo_limit_reached",
      publishedCount: currentCount,
      maxPublishedDemos: input.maxPublishedDemos,
    };
  }

  let slug = existingSlug ?? buildDemoSlug(input.lead.name, input.lead.city);
  let savedRow: DemoRow | undefined;

  if (existingSlug) {
    const rows = (await db`
      UPDATE published_demos
      SET title = ${input.lead.name},
          niche = ${input.lead.category},
          city = ${input.lead.city},
          style_id = ${input.styleId},
          archetype_id = ${input.archetypeId},
          custom_copy = ${input.customCopy ? JSON.stringify(input.customCopy) : null}::jsonb,
          custom_html = ${input.customHtml ?? null},
          lead_snapshot = ${JSON.stringify(input.lead)}::jsonb,
          watermarked = ${input.watermarked},
          published = true,
          updated_at = now()
      WHERE slug = ${existingSlug} AND clerk_user_id = ${input.clerkUserId}
      RETURNING slug, clerk_user_id, lead_id, title, niche, city, style_id, archetype_id,
                custom_copy, custom_html, lead_snapshot, watermarked, published, view_count, created_at, updated_at
    `) as DemoRow[];
    savedRow = rows[0];
  } else {
    // Retry once on the rare random-suffix collision.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const rows = (await db`
          INSERT INTO published_demos (
            slug, clerk_user_id, lead_id, title, niche, city, style_id, archetype_id,
            custom_copy, custom_html, lead_snapshot, watermarked, published
          ) VALUES (
            ${slug}, ${input.clerkUserId}, ${input.lead.id}, ${input.lead.name},
            ${input.lead.category}, ${input.lead.city}, ${input.styleId}, ${input.archetypeId},
            ${input.customCopy ? JSON.stringify(input.customCopy) : null}::jsonb,
            ${input.customHtml ?? null},
            ${JSON.stringify(input.lead)}::jsonb, ${input.watermarked}, true
          )
          RETURNING slug, clerk_user_id, lead_id, title, niche, city, style_id, archetype_id,
                    custom_copy, custom_html, lead_snapshot, watermarked, published, view_count, created_at, updated_at
        `) as DemoRow[];
        savedRow = rows[0];
        break;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (!/duplicate key|unique constraint/i.test(msg) || attempt === 2) throw err;
        slug = buildDemoSlug(input.lead.name, input.lead.city);
      }
    }
  }

  if (!savedRow) throw new Error("Could not save published demo");
  const record = rowToRecord(savedRow);
  if (!record) throw new Error("Saved demo snapshot is invalid");

  // Keep saved_leads.build_state in sync when this lead exists in Neon (best-effort).
  try {
    await db`
      UPDATE saved_leads
      SET build_state = COALESCE(build_state, '{}'::jsonb) || ${JSON.stringify({
            publishedSlug: record.slug,
            styleId: record.styleId,
            archetypeId: record.archetypeId,
            updatedAt: record.updatedAt,
          })}::jsonb,
          updated_at = now()
      WHERE clerk_user_id = ${input.clerkUserId} AND id = ${input.lead.id}
    `;
  } catch {
    // Non-fatal: demo publish already succeeded.
  }

  const publishedCount = existingSlug ? currentCount : currentCount + 1;
  return { ok: true, record, publishedCount, updatedExisting: Boolean(existingSlug) };
}

export async function deletePublishedDemo(clerkUserId: string, slug: string): Promise<boolean> {
  if (!databaseConfigured()) return false;
  await ensureDemoTables();
  const db = sql();
  const rows = (await db`
    DELETE FROM published_demos
    WHERE slug = ${slug} AND clerk_user_id = ${clerkUserId}
    RETURNING slug
  `) as Array<{ slug: string }>;
  return rows.length > 0;
}

export async function getAiCopyUsageCount(clerkUserId: string): Promise<number> {
  if (!databaseConfigured()) return 0;
  await ensureDemoTables();
  const db = sql();
  const period = currentPeriodYm();
  const rows = (await db`
    SELECT count FROM ai_copy_usage
    WHERE clerk_user_id = ${clerkUserId} AND period_ym = ${period}
    LIMIT 1
  `) as Array<{ count: number }>;
  return Number(rows[0]?.count ?? 0);
}

/** Atomically increments monthly AI copy usage if below limit; returns null if quota exceeded. */
export async function consumeAiCopyQuota(
  clerkUserId: string,
  limit: number,
): Promise<{ used: number; limit: number } | null> {
  await ensureAccount(clerkUserId);
  await ensureDemoTables();
  const db = sql();
  const period = currentPeriodYm();
  const rows = (await db`
    INSERT INTO ai_copy_usage (clerk_user_id, period_ym, count, updated_at)
    VALUES (${clerkUserId}, ${period}, 1, now())
    ON CONFLICT (clerk_user_id, period_ym) DO UPDATE
    SET count = ai_copy_usage.count + 1, updated_at = now()
    WHERE ai_copy_usage.count < ${limit}
    RETURNING count
  `) as Array<{ count: number }>;
  if (rows.length === 0) return null;
  return { used: Number(rows[0].count), limit };
}
