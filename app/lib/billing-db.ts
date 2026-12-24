import { neon } from "@neondatabase/serverless";
import { databaseConfigured, ensureScrapeRunsModeColumn } from "@/lib/db";
import { computeEntitlements, type BillingRecord, type BillingStatus, type Entitlements } from "@/lib/entitlements";
import type { BillingInterval, PlanId } from "@/lib/pricing";

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database is not configured");
  return neon(url);
}

let billingTablesReady = false;

export async function ensureBillingTables() {
  if (billingTablesReady || process.env.SKIP_RUNTIME_DDL === "true") return;
  const db = sql();
  await db`
    CREATE TABLE IF NOT EXISTS billing_subscriptions (
      clerk_user_id text PRIMARY KEY REFERENCES accounts(clerk_user_id) ON DELETE CASCADE,
      workspace_id text NOT NULL,
      dodo_customer_id text,
      dodo_subscription_id text UNIQUE,
      plan text NOT NULL DEFAULT 'free',
      billing_interval text,
      status text NOT NULL DEFAULT 'free',
      current_period_end timestamptz,
      past_due_ends_at timestamptz,
      cancel_at_period_end boolean NOT NULL DEFAULT false,
      last_event_id text,
      last_event_at timestamptz,
      last_invoice_url text,
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await db`
    CREATE TABLE IF NOT EXISTS billing_webhook_events (
      event_id text PRIMARY KEY,
      event_type text NOT NULL,
      processed_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  billingTablesReady = true;
}

type BillingRow = {
  clerk_user_id: string;
  workspace_id: string;
  dodo_customer_id: string | null;
  dodo_subscription_id: string | null;
  plan: string;
  billing_interval: string | null;
  status: string;
  current_period_end: string | Date | null;
  past_due_ends_at: string | Date | null;
  cancel_at_period_end: boolean;
  last_event_id: string | null;
  last_event_at: string | Date | null;
  last_invoice_url: string | null;
};

function asIso(v: string | Date | null | undefined): string | null {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString();
  const parsed = Date.parse(v);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null;
}

function rowToRecord(row: BillingRow): BillingRecord {
  const plan: PlanId = row.plan === "studio" ? "studio" : row.plan === "pro" ? "pro" : "free";
  const interval: BillingInterval | null =
    row.billing_interval === "year" ? "year" : row.billing_interval === "month" ? "month" : null;
  return {
    clerkUserId: row.clerk_user_id,
    workspaceId: row.workspace_id,
    dodoCustomerId: row.dodo_customer_id,
    dodoSubscriptionId: row.dodo_subscription_id,
    plan,
    billingInterval: interval,
    status: row.status as BillingStatus,
    currentPeriodEnd: asIso(row.current_period_end),
    pastDueEndsAt: asIso(row.past_due_ends_at),
    cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
    lastEventId: row.last_event_id,
    lastEventAt: asIso(row.last_event_at),
    lastInvoiceUrl: row.last_invoice_url,
  };
}

export async function getBillingRecord(clerkUserId: string): Promise<BillingRecord | null> {
  if (!databaseConfigured()) return null;
  await ensureBillingTables();
  const db = sql();
  const rows = await db`
    SELECT clerk_user_id, workspace_id, dodo_customer_id, dodo_subscription_id, plan, billing_interval, status,
           current_period_end, past_due_ends_at, cancel_at_period_end, last_event_id, last_event_at, last_invoice_url
    FROM billing_subscriptions
    WHERE clerk_user_id = ${clerkUserId}
  `;
  const row = rows[0] as BillingRow | undefined;
  return row ? rowToRecord(row) : null;
}

export async function getBillingRecordBySubscriptionId(subId: string): Promise<BillingRecord | null> {
  if (!databaseConfigured()) return null;
  await ensureBillingTables();
  const db = sql();
  const rows = await db`
    SELECT clerk_user_id, workspace_id, dodo_customer_id, dodo_subscription_id, plan, billing_interval, status,
           current_period_end, past_due_ends_at, cancel_at_period_end, last_event_id, last_event_at, last_invoice_url
    FROM billing_subscriptions
    WHERE dodo_subscription_id = ${subId}
  `;
  const row = rows[0] as BillingRow | undefined;
  return row ? rowToRecord(row) : null;
}

export async function getBillingRecordByCustomerId(customerId: string): Promise<BillingRecord | null> {
  if (!databaseConfigured()) return null;
  await ensureBillingTables();
  const db = sql();
  const rows = await db`
    SELECT clerk_user_id, workspace_id, dodo_customer_id, dodo_subscription_id, plan, billing_interval, status,
           current_period_end, past_due_ends_at, cancel_at_period_end, last_event_id, last_event_at, last_invoice_url
    FROM billing_subscriptions
    WHERE dodo_customer_id = ${customerId}
    ORDER BY updated_at DESC
    LIMIT 1
  `;
  const row = rows[0] as BillingRow | undefined;
  return row ? rowToRecord(row) : null;
}

export async function ensureBillingAccountRow(clerkUserId: string) {
  const db = sql();
  await db`
    INSERT INTO accounts (clerk_user_id, updated_at)
    VALUES (${clerkUserId}, now())
    ON CONFLICT (clerk_user_id) DO NOTHING
  `;
}

export async function upsertBillingRecord(record: BillingRecord): Promise<BillingRecord> {
  await ensureBillingTables();
  await ensureBillingAccountRow(record.clerkUserId);
  const db = sql();
  await db`
    INSERT INTO billing_subscriptions (
      clerk_user_id, workspace_id, dodo_customer_id, dodo_subscription_id, plan, billing_interval,
      status, current_period_end, past_due_ends_at, cancel_at_period_end, last_event_id, last_event_at,
      last_invoice_url, updated_at
    ) VALUES (
      ${record.clerkUserId}, ${record.workspaceId}, ${record.dodoCustomerId}, ${record.dodoSubscriptionId},
      ${record.plan}, ${record.billingInterval}, ${record.status},
      ${record.currentPeriodEnd}, ${record.pastDueEndsAt}, ${record.cancelAtPeriodEnd},
      ${record.lastEventId}, ${record.lastEventAt}, ${record.lastInvoiceUrl}, now()
    )
    ON CONFLICT (clerk_user_id) DO UPDATE SET
      workspace_id = EXCLUDED.workspace_id,
      dodo_customer_id = COALESCE(EXCLUDED.dodo_customer_id, billing_subscriptions.dodo_customer_id),
      dodo_subscription_id = COALESCE(EXCLUDED.dodo_subscription_id, billing_subscriptions.dodo_subscription_id),
      plan = EXCLUDED.plan,
      billing_interval = COALESCE(EXCLUDED.billing_interval, billing_subscriptions.billing_interval),
      status = EXCLUDED.status,
      current_period_end = COALESCE(EXCLUDED.current_period_end, billing_subscriptions.current_period_end),
      past_due_ends_at = EXCLUDED.past_due_ends_at,
      cancel_at_period_end = EXCLUDED.cancel_at_period_end,
      last_event_id = EXCLUDED.last_event_id,
      last_event_at = EXCLUDED.last_event_at,
      last_invoice_url = COALESCE(EXCLUDED.last_invoice_url, billing_subscriptions.last_invoice_url),
      updated_at = now()
    WHERE billing_subscriptions.last_event_at IS NULL
       OR EXCLUDED.last_event_at >= billing_subscriptions.last_event_at
  `;
  return record;
}

export async function claimWebhookEvent(eventId: string, eventType: string): Promise<boolean> {
  await ensureBillingTables();
  const db = sql();
  const inserted = await db`
    INSERT INTO billing_webhook_events (event_id, event_type)
    VALUES (${eventId}, ${eventType})
    ON CONFLICT (event_id) DO NOTHING
    RETURNING event_id
  `;
  return inserted.length > 0;
}

export async function unclaimWebhookEvent(eventId: string): Promise<void> {
  await ensureBillingTables();
  const db = sql();
  await db`
    DELETE FROM billing_webhook_events
    WHERE event_id = ${eventId}
  `;
}

export async function getUserEntitlements(clerkUserId: string): Promise<Entitlements> {
  const record = await getBillingRecord(clerkUserId);
  return computeEntitlements(record);
}

export async function countMonthlyScrapeRuns(clerkUserId: string): Promise<number> {
  if (!databaseConfigured()) return 0;
  await ensureScrapeRunsModeColumn();
  const db = sql();
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);
  const rows = await db`
    SELECT COUNT(*)::int AS cnt
    FROM scrape_runs
    WHERE clerk_user_id = ${clerkUserId}
      AND created_at >= ${startOfMonth.toISOString()}
      AND mode IN ('live', 'live-pending')
  `;
  const row = rows[0] as { cnt?: number } | undefined;
  return Number(row?.cnt ?? 0);
}
