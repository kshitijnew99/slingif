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
  lead_count integer NOT NULL DEFAULT 0,
  mode text NOT NULL DEFAULT 'live',
  leads jsonb NOT NULL DEFAULT '[]'::jsonb,
  audits jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS scrape_runs_user_created_idx ON scrape_runs (clerk_user_id, created_at DESC);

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
