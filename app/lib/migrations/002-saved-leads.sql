-- Slingif migration 002: persistent saved_leads table + scrape_runs metadata columns
-- Safe and idempotent: additive only, never drops, truncates, or deletes existing rows.

ALTER TABLE scrape_runs
  ADD COLUMN IF NOT EXISTS country text NOT NULL DEFAULT '';

ALTER TABLE scrape_runs
  ADD COLUMN IF NOT EXISTS plan_at_time text NOT NULL DEFAULT 'free';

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
);

CREATE INDEX IF NOT EXISTS saved_leads_user_last_seen_idx
  ON saved_leads (clerk_user_id, last_seen_at DESC);

CREATE INDEX IF NOT EXISTS saved_leads_user_archived_idx
  ON saved_leads (clerk_user_id, archived);

CREATE INDEX IF NOT EXISTS saved_leads_user_last_run_idx
  ON saved_leads (clerk_user_id, last_run_id);

-- If using the least-privilege slingif_app role from 001-rls-least-privilege.sql, also run:
-- GRANT SELECT, INSERT, UPDATE, DELETE ON saved_leads TO slingif_app;
