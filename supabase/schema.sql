-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/ryghstvqcloircezzvbu/sql

-- Key-value store for app settings (auto-message config, etc.)
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

-- Persistent webhook event log
CREATE TABLE IF NOT EXISTS webhook_events (
  id          BIGSERIAL PRIMARY KEY,
  type        TEXT,
  trade_hash  TEXT,
  payload     JSONB,
  received_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookups by trade hash and time
CREATE INDEX IF NOT EXISTS idx_webhook_events_trade_hash ON webhook_events (trade_hash);
CREATE INDEX IF NOT EXISTS idx_webhook_events_received_at ON webhook_events (received_at DESC);

-- Optional: auto-delete events older than 30 days to keep the table lean
-- (run this once, or set up a pg_cron job)
-- DELETE FROM webhook_events WHERE received_at < NOW() - INTERVAL '30 days';
