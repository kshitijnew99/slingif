-- Slingif P2 migration: schema alignment + least-privilege role template + optional RLS
-- Run Part A directly in Neon SQL Editor (safe and idempotent — zero downtime).
-- DO NOT run Part B until the app sets `app.current_user_id` per transaction via
-- `SELECT set_config('app.current_user_id', $1, true)` or tenant queries will return 0 rows.

-- ============================================================================
-- PART A: Schema alignment (idempotent, matches app/lib/schema.sql)
-- ============================================================================
ALTER TABLE account_prefs
  ADD COLUMN IF NOT EXISTS offer_currency text NOT NULL DEFAULT 'USD';

ALTER TABLE scrape_runs
  ADD COLUMN IF NOT EXISTS mode text NOT NULL DEFAULT 'live';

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
);

CREATE TABLE IF NOT EXISTS billing_webhook_events (
  event_id text PRIMARY KEY,
  event_type text NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- Least-privilege app role (cutover template — replace password before running)
-- 1. Create the role and grant DML only (no CREATE/ALTER/DROP/owner rights).
-- 2. Set SKIP_RUNTIME_DDL=true on the Cloudflare Worker and local env.
-- 3. Update DATABASE_URL secret to connect as slingif_app.
-- ============================================================================
-- CREATE ROLE slingif_app WITH LOGIN PASSWORD '<STRONG_RANDOM_PASSWORD>';
-- GRANT USAGE ON SCHEMA public TO slingif_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON
--   accounts,
--   account_prefs,
--   workspace_state,
--   scrape_runs,
--   billing_subscriptions,
--   billing_webhook_events
-- TO slingif_app;
-- REVOKE CREATE ON SCHEMA public FROM slingif_app;

-- ============================================================================
-- PART B: Optional Row-Level Security (enable ONLY after app passes
-- `app.current_user_id` inside every user-scoped transaction; webhooks need
-- a separate bypass/service role for cross-tenant lookups).
-- ============================================================================
-- ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE account_prefs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE workspace_state ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE scrape_runs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE billing_subscriptions ENABLE ROW LEVEL SECURITY;
--
-- CREATE POLICY accounts_tenant ON accounts
--   USING (clerk_user_id = current_setting('app.current_user_id', true))
--   WITH CHECK (clerk_user_id = current_setting('app.current_user_id', true));
-- CREATE POLICY account_prefs_tenant ON account_prefs
--   USING (clerk_user_id = current_setting('app.current_user_id', true))
--   WITH CHECK (clerk_user_id = current_setting('app.current_user_id', true));
-- CREATE POLICY workspace_state_tenant ON workspace_state
--   USING (clerk_user_id = current_setting('app.current_user_id', true))
--   WITH CHECK (clerk_user_id = current_setting('app.current_user_id', true));
-- CREATE POLICY scrape_runs_tenant ON scrape_runs
--   USING (clerk_user_id = current_setting('app.current_user_id', true))
--   WITH CHECK (clerk_user_id = current_setting('app.current_user_id', true));
-- CREATE POLICY billing_subscriptions_tenant ON billing_subscriptions
--   USING (clerk_user_id = current_setting('app.current_user_id', true))
--   WITH CHECK (clerk_user_id = current_setting('app.current_user_id', true));
