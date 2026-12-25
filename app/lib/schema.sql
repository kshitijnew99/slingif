CREATE TABLE IF NOT EXISTS accounts (
  clerk_user_id text PRIMARY KEY,
  email text,
  name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS account_prefs (
  clerk_user_id text PRIMARY KEY REFERENCES accounts(clerk_user_id) ON DELETE CASCADE,
  niches text[] NOT NULL DEFAULT '{}',
  city text NOT NULL DEFAULT '',
  count integer NOT NULL DEFAULT 12,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  offer_price integer NOT NULL DEFAULT 0,
  offer_currency text NOT NULL DEFAULT 'USD',
  language text NOT NULL DEFAULT 'hinglish',
  daily_limit integer NOT NULL DEFAULT 10,
  platform text NOT NULL DEFAULT 'lovable',
  onboarding_done boolean NOT NULL DEFAULT false,
  apply_onboarding_target boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workspace_state (
  clerk_user_id text PRIMARY KEY REFERENCES accounts(clerk_user_id) ON DELETE CASCADE,
  state jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scrape_runs (
  id text PRIMARY KEY,
  clerk_user_id text NOT NULL REFERENCES accounts(clerk_user_id) ON DELETE CASCADE,
  niche text NOT NULL,
  city text NOT NULL,
  country text NOT NULL DEFAULT '',
  plan_at_time text NOT NULL DEFAULT 'free',
  lead_count integer NOT NULL DEFAULT 0,
  mode text NOT NULL DEFAULT 'live',
  leads jsonb NOT NULL DEFAULT '[]'::jsonb,
  audits jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS scrape_runs_user_created_idx ON scrape_runs (clerk_user_id, created_at DESC);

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

CREATE INDEX IF NOT EXISTS saved_leads_user_last_seen_idx ON saved_leads (clerk_user_id, last_seen_at DESC);
CREATE INDEX IF NOT EXISTS saved_leads_user_archived_idx ON saved_leads (clerk_user_id, archived);
CREATE INDEX IF NOT EXISTS saved_leads_user_last_run_idx ON saved_leads (clerk_user_id, last_run_id);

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
