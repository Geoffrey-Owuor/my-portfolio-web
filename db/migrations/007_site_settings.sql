-- Site-wide settings the owner changes in /manage, one row per setting. The
-- homepage's festive effect ("festivity") is the first; with no row it runs on
-- Auto. Safe to run again.
CREATE TABLE IF NOT EXISTS site_settings (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT NOW()
);
