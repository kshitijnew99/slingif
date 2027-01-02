-- Slingif migration 003: Build v3 published multi-page demos + monthly AI copy quota
-- Safe and idempotent: additive only, never drops, truncates, or deletes existing rows.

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
);

CREATE INDEX IF NOT EXISTS published_demos_user_published_idx
  ON published_demos (clerk_user_id, published);

CREATE INDEX IF NOT EXISTS published_demos_user_lead_idx
  ON published_demos (clerk_user_id, lead_id);

CREATE TABLE IF NOT EXISTS ai_copy_usage (
  clerk_user_id text NOT NULL REFERENCES accounts(clerk_user_id) ON DELETE CASCADE,
  period_ym text NOT NULL,
  count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (clerk_user_id, period_ym)
);

-- If using the least-privilege slingif_app role from 001-rls-least-privilege.sql, also run:
-- GRANT SELECT, INSERT, UPDATE, DELETE ON published_demos, ai_copy_usage TO slingif_app;
